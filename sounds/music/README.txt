NovaCraftZ — MUSIC
==================
The game's music is the files in this folder (.mp3, .ogg or .wav — mp3 keeps the game small):

  calm_main.mp3     calm song 1  (NovaCraft Main)
  calm_2.mp3        calm song 2  (NovaCraft 2)
                    -> one plays ONCE to the end, then 1.5-4 minutes of quiet, then the other fades in (like Minecraft)
  fight.mp3         zombies after you: fades in over the calm song, loops while the fight lasts, then fades away
  danger_small.mp3  small danger: 1-2 zombies after you (instead of fight.mp3)
  fight.mp3 plays for 3-9 zombies
  horde.mp3         Zombie fight 2: a horde after you (10+ zombies) — plays instead of fight.mp3
                    (the danger songs go through the EQ in Options -> Audio -> Danger music EQ)
  struggle.mp3      (optional) a zombie on top of you in Mission 1
  mission_run.mp3   (optional) Mission 1: 3-2-1 RUN!

To swap a song: replace the file, keep the name.
Timings (quiet gap, fade speeds, how many zombies is a horde): the CFG at the top of js/music108.js.
Volume: Options -> Audio -> Background music (calm) / Danger music (fight).

THEN: double-click  "Rebuild index.bat"  (in the GitHub folder).
It packs the files into index.html (the web game) AND updates the Windows exe.
(dev.html and the exe read this folder straight away; index.html needs the rebuild.)
