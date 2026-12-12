# Carrying this Claude Code conversation to another computer

This folder holds the transcript of the Claude Code session that wrote the pass screen, the
worker-thread server and the card-choosing screens. Copy it into place on another computer and the
conversation can be carried on there, with everything already said still in view.

    75241447-6e4a-49db-bcca-31986fdf3a34.jsonl

## To pick it up on another computer

1. Clone the repository and get this branch:

       git clone https://github.com/JackVonn/Arcane-Table-.git
       cd Arcane-Table-
       git checkout claude

2. Claude Code keeps each project's conversations in a folder named after the project's path, with
   the separators turned into dashes. **The folder name has to match where the project sits on that
   computer**, or Claude Code will not find the conversation. On the machine this was recorded on the
   project lives at `C:\projects\playing-tables\playing tables`, so the folder is:

       C:\Users\<you>\.claude\projects\C--projects-playing-tables-playing-tables\

   Put the clone at the same path and the name above is the one to use. If you put the clone
   somewhere else, work the name out from that path instead: drop the `:`, and turn every `\`, `/`
   and space into a dash. (`D:\games\arcane table` becomes `D--games-arcane-table`.) The surest way
   is to start Claude Code once in the project and see which folder it makes.

3. Copy the `.jsonl` file into that folder, keeping its name.

4. Start Claude Code in the project folder and pick the conversation up:

       claude --resume

   It lists the conversations it can see; choose this one. `claude --continue` reopens the most
   recent one instead.

## Worth knowing

- **The transcript stops where it was copied.** Anything said after that is not in it. To bring it up
  to date, copy the live file over this one again and commit:

      cp ~/.claude/projects/C--projects-playing-tables-playing-tables/*.jsonl claude-session/

  (On Windows the folder is `C:\Users\<you>\.claude\projects\...`.)
- **An email address was taken out.** The author's email appeared in the conversation (Claude had
  used it as a contact address when calling Scryfall). Because this repository is public, those
  places now read `redacted@example.com`. Nothing else was changed, and the conversation reads the
  same.
- **No passwords, keys or tokens are in here**; it was checked before committing.
- The file is about 3.4 MB, so cloning this branch costs that much more than the others.
- The conversation mentions paths from the computer it ran on (`C:\projects\…`, `C:\Users\mikev\…`).
  They are only mentioned, and nothing reads them when the conversation is resumed.
