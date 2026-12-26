# 2026-12-26: M4 is keeping packages secure

The owner chose what "M4: Something new" should be: tests in a real browser, and security updates that mostly look after themselves. It's now [M4: Secure packages](../m04-secure-packages/), with six steps. "M5: Something new" is a title only, for the owner to choose from the [backlog](../backlog.md).

- **Browser tests come first,** because an update that merges by itself needs them.
- **Only security fixes are automatic.** The backlog's idea was to raise every package's version. A version only days old is the most likely to be harmful, so ordinary updates stay in the backlog.
- **Faulty packages are pinned when an ordinary update can't fix them.** The owner chose this. Both packages with faults today need it.
- **The check merges by itself** when every test passes and the built site is the same. If only the styles and scripts behind the pages change, it also compares screenshots, and merges if nothing looks different. The owner chose this, knowing that a changed script can do something no screenshot shows. The owner decides about anything else.
