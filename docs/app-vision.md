# Name

- The app is called "Riff Master"

# Users

- Users are amateur guitarists and guitar instructors who teach live and via video conferencing.

# Value proposition

riff-master provides and easy way to create and share simple tabelature for a riff, including the ability to copy the riff to clipboard as a courier text table or as an image.

# Key features

Simple mobile-friendly one-screen design with the app name at the top, and below it:

- a title for the riff
- The main element is a 6 string staff; in standard tuning showing 4 or so meausres (configurable). The measures show counting in 4/4 time as in "1 + 2 + 3 + 4 +".
- A chord can be entered per measure or half measure, and it will indicate on the string of the staff which fret to pluck.
  Simple operations:
- The user can tap on the staff to add a chord, which is represented as a vertical line with fret numbers on it. The user can drag the elements of chord (each active string) left and right to change its position in the measure, and drag the fret numbers up and down to change which fret is plucked on each string.
- a user can manually click a string for a point in the measure and change the fret number.
  Sharing:
- A copy button allows the user to copy the riff to clipboard as a courier text table, which can be pasted into a text document or chat message.
- another button permist copying/saving the riff as an image.
- a share button generates a unique URL that can be shared with others to view the riff. The URL encodes the riff data so that no backend is needed.

# Example scenario

Here is an example session.

todd is generating the first measures of paul simon's american tune.

1. todd opens riff master and sees the staff with 6 strings and 4 measures; with eight counts in each measure (1 + 2 + 3 + 4 +).
2. todd clicks on the first staff and add a "C" chord. The app adds a vertical line with "0" on the 3rd string, "1" on the 2nd string, and "0" on the first string.
3. Todd drages the numbers on the strings to the appropriate parts in the measure to indicate the finger style

# Coding notes

- us an SVG to create the staff
- ask me before adding any libraries
- make the styling simple; but use tailwind.
- don't implement any storage or backend yet.
-

# Testing notes

- Define unit tests for cases like entering a chord and dragging/editing each point
- Define to verify copy format
