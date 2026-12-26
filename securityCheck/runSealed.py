#!/usr/bin/env python3
"""Runs a command in a folder, with no keys, no internet, and nothing else in reach but the system's own programs.

It gives the folder to the user that the command runs as.

It's in Python because Node can't make the system calls that close the command off.

Usage: runSealed.py <folder> <command> [argument...]
"""

import ctypes
import fcntl
import os
import platform
import shutil
import signal
import socket
import struct
import subprocess
import sys

SEALED_USER_ID = 61999
SITE_FOLDER = "/site"
NEW_ROOT = "/mnt"
HOME_FOLDER = "/tmp/home"
BROWSERS_FOLDER = "/opt/pw-browsers"
SYSTEM_FOLDERS = ["/usr", "/etc/alternatives", "/etc/fonts", BROWSERS_FOLDER]
SYSTEM_FILES = ["/etc/ld.so.cache", "/etc/localtime"]
DEVICES = ["/dev/null", "/dev/zero", "/dev/full", "/dev/random", "/dev/urandom"]
GENERATED_FILES = {
    "/etc/passwd": f"sealed:x:{SEALED_USER_ID}:{SEALED_USER_ID}::{HOME_FOLDER}:/bin/sh\n",
    "/etc/group": f"sealed:x:{SEALED_USER_ID}:\n",
    "/etc/hosts": "127.0.0.1 localhost\n",
}

SIOCSIFFLAGS = 0x8914
IFF_UP_AND_RUNNING = 0x41
PR_SET_PDEATHSIG = 1
PR_SET_SECCOMP = 22
PR_SET_NO_NEW_PRIVS = 38
SECCOMP_MODE_FILTER = 2

libc = ctypes.CDLL(None, use_errno=True)


def main():
    if os.geteuid() != 0 or platform.machine() != "x86_64":
        sys.exit("runSealed.py needs root on an x86_64 Linux machine, such as a Claude cloud session.")
    if sys.argv[1] == "--inside":
        sys.exit(run_inside(*sys.argv[2:4], sys.argv[4:]))
    node_folder = os.path.dirname(os.path.dirname(os.path.realpath(shutil.which("node"))))
    # Without this, stopping the program that called this script would leave the packages' code running.
    call_prctl(PR_SET_PDEATHSIG, signal.SIGKILL)
    os.dup2(os.open("/dev/null", os.O_RDONLY), 0)
    os.closerange(3, os.sysconf("SC_OPEN_MAX"))
    os.execvpe(
        "unshare",
        get_unshare_command(os.path.abspath(sys.argv[1]), node_folder, sys.argv[2:]),
        get_environment(node_folder),
    )


def get_unshare_command(folder, node_folder, command):
    namespaces = ["--mount", "--pid", "--net", "--ipc", "--uts", "--cgroup"]
    inside_command = [sys.executable, "-I", os.path.abspath(__file__), "--inside"]
    return ["unshare", *namespaces, "--fork", "--kill-child", *inside_command, folder, node_folder, *command]


# Drop privileges only in the child. If the packages' code ran as this process's user, it could outlive the command.
def run_inside(folder, node_folder, command):
    build_file_system(folder, node_folder)
    start_loopback_network()
    command_process_id = os.fork()
    if command_process_id == 0:
        drop_privileges()
        os.chdir(SITE_FOLDER)
        os.execvp(command[0], command)
    while True:
        ended_process_id, status = os.wait()
        if ended_process_id == command_process_id:
            return os.waitstatus_to_exitcode(status)


def build_file_system(folder, node_folder):
    mount("-t", "tmpfs", "-o", "mode=755", "tmpfs", NEW_ROOT)
    for system_folder in {*SYSTEM_FOLDERS, node_folder}:
        if os.path.isdir(system_folder):
            mount_read_only(system_folder)
    for system_file in SYSTEM_FILES:
        if os.path.exists(system_file):
            shutil.copy(system_file, NEW_ROOT + system_file)
    for generated_file, contents in GENERATED_FILES.items():
        with open(NEW_ROOT + generated_file, "w") as file:
            file.write(contents)
    for link in ["bin", "sbin", "lib", "lib64"]:
        os.symlink(f"usr/{link}", f"{NEW_ROOT}/{link}")
    add_devices()
    os.mkdir(f"{NEW_ROOT}/proc")
    mount("-t", "proc", "-o", "nosuid,nodev,noexec", "proc", f"{NEW_ROOT}/proc")
    os.mkdir(f"{NEW_ROOT}/tmp")
    mount("-t", "tmpfs", "-o", "mode=1777,nosuid,nodev", "tmpfs", f"{NEW_ROOT}/tmp")
    os.mkdir(NEW_ROOT + HOME_FOLDER)
    os.chown(NEW_ROOT + HOME_FOLDER, SEALED_USER_ID, SEALED_USER_ID)
    subprocess.run(["chown", "--recursive", "--no-dereference", f"{SEALED_USER_ID}:{SEALED_USER_ID}", folder], check=True)
    os.mkdir(NEW_ROOT + SITE_FOLDER)
    mount("--bind", folder, NEW_ROOT + SITE_FOLDER)
    mount("-o", "remount,bind,nosuid,nodev", NEW_ROOT + SITE_FOLDER)
    old_root = f"{NEW_ROOT}/old-root"
    os.mkdir(old_root)
    subprocess.run(["/usr/sbin/pivot_root", NEW_ROOT, old_root], check=True)
    os.chdir("/")
    subprocess.run(["umount", "--lazy", "/old-root"], check=True)
    os.rmdir("/old-root")
    mount("-o", "remount,ro", "/")


def mount_read_only(system_folder):
    os.makedirs(NEW_ROOT + system_folder)
    mount("--bind", system_folder, NEW_ROOT + system_folder)
    mount("-o", "remount,bind,ro,nosuid,nodev", NEW_ROOT + system_folder)


def add_devices():
    os.mkdir(f"{NEW_ROOT}/dev")
    for device in DEVICES:
        open(NEW_ROOT + device, "w").close()
        mount("--bind", device, NEW_ROOT + device)
    os.symlink("/proc/self/fd", f"{NEW_ROOT}/dev/fd")
    os.mkdir(f"{NEW_ROOT}/dev/shm")
    mount("-t", "tmpfs", "-o", "mode=1777,nosuid,nodev", "tmpfs", f"{NEW_ROOT}/dev/shm")


def mount(*arguments):
    subprocess.run(["mount", *arguments], check=True)


def start_loopback_network():
    with socket.socket() as any_socket:
        fcntl.ioctl(any_socket, SIOCSIFFLAGS, struct.pack("16sH14x", b"lo", IFF_UP_AND_RUNNING))


def drop_privileges():
    os.setsid()
    os.setgroups([])
    os.setresgid(SEALED_USER_ID, SEALED_USER_ID, SEALED_USER_ID)
    os.setresuid(SEALED_USER_ID, SEALED_USER_ID, SEALED_USER_ID)
    call_prctl(PR_SET_NO_NEW_PRIVS, 1)
    block_connections_to_the_host_machine()


# A separate network doesn't cover AF_VSOCK, which connects a virtual machine to the computer it runs on.
def block_connections_to_the_host_machine():
    load_word, jump_if_equal, jump_if_at_least, answer = 0x20, 0x15, 0x35, 0x06
    allow, refuse, kill = 0x7FFF0000, 0x00050000, 0x80000000
    system_call_number_at, architecture_at, first_argument_at = 0, 4, 16
    x86_64, first_x32_system_call = 0xC000003E, 0x40000000
    socket_call, io_uring_setup_call = 41, 425
    no_such_call, no_such_address_family = 38, 97
    # Each jump skips this many lines when true, then when false. Recount them after adding a line, or calls get through.
    instructions = [
        (load_word, 0, 0, architecture_at),
        (jump_if_equal, 1, 0, x86_64),
        (answer, 0, 0, kill),
        (load_word, 0, 0, system_call_number_at),
        (jump_if_at_least, 0, 1, first_x32_system_call),
        (answer, 0, 0, refuse | no_such_call),
        (jump_if_equal, 0, 1, io_uring_setup_call),
        (answer, 0, 0, refuse | no_such_call),
        (jump_if_equal, 1, 0, socket_call),
        (answer, 0, 0, allow),
        (load_word, 0, 0, first_argument_at),
        (jump_if_equal, 0, 1, socket.AF_VSOCK),
        (answer, 0, 0, refuse | no_such_address_family),
        (answer, 0, 0, allow),
    ]
    packed_instructions = ctypes.create_string_buffer(b"".join(struct.pack("HBBI", *instruction) for instruction in instructions))
    program = struct.pack("HxxxxxxP", len(instructions), ctypes.addressof(packed_instructions))
    call_prctl(PR_SET_SECCOMP, SECCOMP_MODE_FILTER, program)
    try:
        socket.socket(socket.AF_VSOCK, socket.SOCK_STREAM).close()
    except OSError:
        return
    sys.exit("runSealed.py couldn't block connections to the host machine.")


def call_prctl(option, value, pointer=None):
    if libc.prctl(option, ctypes.c_ulong(value), pointer, 0, 0) != 0:
        raise OSError(ctypes.get_errno(), f"prctl option {option} failed")


def get_environment(node_folder):
    return {
        "PATH": f"{node_folder}/bin:/usr/local/bin:/usr/bin:/bin",
        "HOME": HOME_FOLDER,
        "LANG": "C.UTF-8",
        "PLAYWRIGHT_BROWSERS_PATH": BROWSERS_FOLDER,
        "npm_config_update_notifier": "false",
    }


main()
