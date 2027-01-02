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
challenges: 3
criteria: ["B", "C"]
question: "How does the count rate of a radioactive sample change with time?"
mission_hint: "Measure the background first. Then count one source until the run ends, and keep the tube in the same place."
variables:
  independent: "Time since the first count began (s)"
  dependent: "Corrected count in 10 s (count minus background)"
  controlled: "Distance from the source to the tube, amount of source, length of each count (10 s)"
steps:
  - "Choose No source and press Start. Count for 2 minutes, then pull the yellow line to the mean of the 12 bars. This is the background."
  - "Choose protactinium-234m and press Start. Keep the tube still. What happens to the corrected count again and again?"
  - "Pull marker A to a count, and B to half of that count. Press Save A to B. Repeat from a start at least 40 s later. What do you notice?"
  - "Change only the amount, or only the distance, and run again. Compare the half-lives on the wall card, and use the large graph to compare your runs. What changes, and what does not?"
  - "Extension: count the mystery sample, save its half-life and use the list in the hint to name it."
grade10: "A source gives 640 counts in 10 s, and the background is 40. Its half-life is 90 s. Calculate the count you expect after 270 s, and explain why a real count may be different."
safety: "This is a simulation. In a real lab, only the teacher handles the radioactive source, for a short time, and puts it back in its locked box. Students stay back, never touch a source, do not eat or drink, and wash their hands at the end. Your teacher follows the rules for your school."
worksheet:
  table: ["Time (s)", "Counts in 10 s", "Background", "Corrected count"]
  xaxis: "Time (s)"
  yaxis: "Corrected count in 10 s"
eal_unit: "atoms"
---
