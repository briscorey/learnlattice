---
title: "Owner review queue"
description: "Private checklist of pages waiting for the site owner's review."
url: "/review/"
layout: "review"
# Private working page for the site owner: never listed, searched, indexed or in the sitemap.
# The page lists itself from front matter (`owner_review: true`), so new pages join the queue automatically.
noindex: true
interactive: false
sitemap:
  disable: true
build:
  list: never
  render: always
---
