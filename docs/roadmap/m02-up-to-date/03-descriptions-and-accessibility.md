# Add descriptions, link previews and basic accessibility

Help people find the pages, show a proper preview when someone shares a link, and make the site usable with a screen reader or a keyboard.

## Acceptance criteria

- Each of the 17 pages has its own title and a one-sentence description that says what's on it.
- **After merging:** Sharing a link to any page shows its title, description and a picture that suits it, in Discord and other apps that show previews.
- Every image has alternative text: a card's name, a short description for a picture that says something, or empty text for decoration, such as the background pictures.
- The colour and rarity filter buttons say what they are and whether they're on, to a screen reader as well as by looks.
- Every link and button can be reached and used with the keyboard, and shows when it's selected.
- Text can be read against the picture behind it, meeting the usual contrast level (WCAG AA).
- The site keeps its look. Contrast and keyboard fixes are the smallest that meet the criteria above, such as darkening the picture behind the text a little more. The pictures, fonts, layout and overall colours stay. The pull request lists each visible change, with its reason.
- An automatic accessibility check finds no serious problems on any page. The pull request lists anything left, with the reason.
- The pages say they're in English, and the site has a name when someone adds it to their phone's home screen. Both were blank before this step.

## Additional information

- Before this step, every page had a title, but none had a description, and no image on the site had alternative text.
- The Space the Convergence card list has each card's name. The two Arkham Horror galleries only have image file names, which spell out the card's name with a few exceptions.
- The rules FAQ is long. Links to single questions would help people share an answer, but that's an idea for the [backlog](../backlog.md), not part of this step.
