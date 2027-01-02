---
title: "Radioactive Decay and Half-life"
seo_title: "Half-life Virtual Lab: Radioactive Decay Simulation | LearnLattice"
seo_description: "Free half-life virtual lab: measure background radiation, count with a Geiger-Müller tube, find the half-life from a decay curve, name a mystery isotope."
description: "Count the radiation from short-lived sources with a Geiger-Müller tube. Subtract the background, find the half-life from your own curve, and name a mystery isotope."
date: 2027-01-02
lab: "half-life"
weight: 53
grades: ["Grade 9", "Grade 10"]
topic: "Physics · radioactivity"
criteria: ["B", "C"]
question: "How does the count rate of a radioactive sample change with time?"
mission_hint: "Measure the background first. Then count one source until the run ends, and keep the tube in the same place."
variables:
  independent: "Time since the first count began (s)"
  dependent: "Corrected count in 10 s (count minus background)"
  controlled: "Distance from the source to the tube, amount of source, length of each count (10 s)"
steps:
  - "Choose No source and press Start. Count for 2 minutes, then pull the yellow line to the mean of your counts. This is the background."
  - "Choose protactinium-234m and press Start. Watch the corrected count. What happens to it again and again?"
  - "Pull marker A to one count, and B to the place where the curve is at half of it. Save A to B. Repeat from a later start. What do you notice?"
  - "Change the amount of source or the distance of the tube. Which of these changes the half-life?"
  - "Extension: count the mystery sample, find its half-life and use the list in the hint to name it."
grade10: "A source gives 640 counts in 10 s, and the background is 40. Its half-life is 90 s. Calculate the count you expect after 270 s, and explain why a real count may be different."
safety: "In a real lab, only trained staff handle radioactive sources. They use tongs, keep their distance, keep the time short and put each source back in its lead-lined box."
lessons: ["/resources/grade-9-atomic-theory-and-periodic-patterns-companion-investigation-pack"]
worksheet:
  table: ["Time (s)", "Counts in 10 s", "Background", "Corrected count"]
  xaxis: "Time (s)"
  yaxis: "Corrected count in 10 s"
eal_unit: "atoms"
---
