---
title: "Grades 6–9"
description: "Browse the Grades 6–9 mathematics and science library by grade level. Each collection combines inquiry-based unit plans with companion worksheets, labs, and investigation packs connected to MYP criteria."
seo_description: "Browse the Grades 6–9 maths and science library by grade: unit plans with companion worksheets, labs and investigation packs mapped to MYP criteria."
# "MYP Year N" values in year_levels would build /year-levels/myp-year-N/ term pages that duplicate the grade hubs.
# Never render or list them; static/_redirects sends their URLs to /year-levels/grade-(N+5)/ (tools/check_built.py, 24).
cascade:
  - _target:
      path: "/year-levels/myp-year-*"
    build:
      render: never
      list: never
  # Grade 10 is not live yet (data/grades.yaml status: soon): hold its hub back even if a page already carries
  # "Grade 10". At launch delete this entry and flip the status in data/grades.yaml (check_built.py 24 checks both).
  - _target:
      path: "/year-levels/grade-10"
    build:
      render: never
      list: never
---
