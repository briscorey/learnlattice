---
title: "Shelf review: topics, columns and gaps"
description: "Private review of where every maths and science item would sit on the redesigned subject pages, and the empty spots by topic, grade and column."
url: "/internal/shelf-review/"
layout: "shelf-review"
# Private working page for the site owner (subject-pages redesign, step 1): never listed, searched, indexed, in a
# feed or in the sitemap, like /review/. It lists itself from layouts/partials/shelf/collect.html, so it is always
# current. Its JSON twin /internal/shelf-review/index.json is read by tools/check_shelf.py.
noindex: true
interactive: false
outputs: ["HTML", "JSON"]
sitemap:
  disable: true
build:
  list: never
  render: always
---
