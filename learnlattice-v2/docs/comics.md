# Comics

`/comics/` and one page per comic. Zib (yellow, jumps to the wrong idea) and Moss (green, asks the good question) are drawn for LearnLattice in
code. Nothing is traced or taken from another comic.

- `tools/comics/kit.js`: the cast, speech bubbles, sound words, backgrounds and props.
- `tools/comics/<slug>.js`: one story, eight panels. Run it with node: it writes `layouts/partials/comics/<slug>.html`.
- `content/comics/<slug>.md`: title, wrong idea, words, three questions, teacher note.
- `tools/comics/covers.py`: the card picture and the sharing picture. Add the slug to `PANEL` and `SECOND`.
- `tools/comics/pins.py`: the Pinterest pins and the text to paste (`docs/marketing/comic-pins.md`). Add the slug to `START`.
- `data/topic_sets.yaml`: `comics: [<slug>]` puts it in the "More on ..." row of its topic.

One comic, one wrong idea. At most about 20 words in a panel, a stop point for the teacher, and a joke at the end.
