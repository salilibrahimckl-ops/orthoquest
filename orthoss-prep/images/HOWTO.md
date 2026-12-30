# Adding image questions (X-rays, clinical photos)

PRIORITY (Salil, 30 Dec 2026): picture versions of past-paper imaging questions first.
Run `node tools/pyq_models.js prep 20 img` - it lists FNB imaging PYQs that have no picture model yet. For each, find a
Commons image showing that finding (TARGETS below help), and write a FET question that needs the image, testing the same
topic as the PYQ. Add "ref":"<PYQ id>" to the batch entry (img_add.js keeps it). Only after those are covered, use the
general TARGETS. The FET mock already serves about 12% image questions.

1. `python3 tools/img_pick.py 2 <Commons categories...>` (see TARGETS below; pick categories not yet well covered —
   check which `cat` values are already in images/CREDITS.json via the source files).
2. `python3 tools/img_sheet.py`, then LOOK at every sheet (Read tool on /tmp/imgdl/sheet_NN.jpg). Use only images that clearly
   show the finding, are good quality, and whose finding you are sure of. Skip book scans, CT/MRI collages unless excellent,
   images with text labels that give the answer away, and duplicates.
3. Copy chosen files into images/ (cp /tmp/imgdl/<file> images/), write a batch JSON for tools/img_add.js
   (fields: topic, q, o[4], a, e, img "images/<file>", credit "<Author>, <licence>, via Wikimedia Commons", source, license, exam "FET").
   The question must need the image: "The radiograph shows…", "The lesion marked…". FET style; key not the longest option.
4. `node tools/img_add.js batch.json`, then commit images/ + my-questions.json and push.

Kerala PSC papers (2018, 2021) had no images, so image questions are FET only.

TARGETS (Commons category names): X-rays_of_fractures_of_the_human_forearm X-rays_of_fractures_of_the_human_clavicle
X-rays_of_fractures_of_the_human_pelvis X-rays_of_fractures_of_the_human_scapula X-rays_of_fractures_of_the_human_femur
X-rays_of_elbow_fractures X-rays_of_Salter–Harris_fractures_of_ankle X-rays_of_Salter–Harris_fractures_of_distal_radius
X-rays_of_greenstick_fractures X-rays_of_avulsion_fractures X-rays_of_the_hip_dislocation X-rays_of_elbow_luxation
X-rays_of_patellar_tendon_rupture X-rays_of_quadriceps_tendon_rupture X-rays_of_avascular_necrosis X-rays_of_coxarthrosis
X-rays_of_knee_osteoarthritis X-rays_of_rheumatoid_arthritis X-rays_of_psoriatic_arthritis X-rays_of_pathologic_fractures
X-rays_of_metastatic_fractures X-rays_of_stress_fractures X-rays_of_pseudarthrosis_in_human_bones
X-rays_of_congenital_pseudarthrosis_in_human_bones X-rays_of_exostoses X-rays_of_rotator_cuff_tear X-rays_of_separated_shoulder
X-rays_of_carpal_and_metacarpal_luxations X-rays_of_osteogenesis_imperfecta X-rays_of_achondroplasia
X-rays_of_congenital_hip_dislocation X-rays_of_spondylolisthesis X-rays_of_osteosarcoma X-rays_of_Ewing%27s_sarcoma
X-rays_of_giant_cell_tumor_of_bone X-rays_of_multiple_myeloma X-rays_of_compression_fractures X-rays_of_hallux_rigidus
X-rays_of_periprosthetic_fractures X-rays_of_external_fixations X-rays_of_sacroiliitis X-rays_of_knee_dislocation
X-rays_of_fractures_of_cervical_vertebra X-rays_of_occult_fractures X-rays_of_toe_luxation X-rays_of_finger_luxation
Also disease categories (look for photo/X-ray files inside): Clubfoot Hip_dysplasia Rickets Osteomyelitis Scoliosis
Dupuytren%27s_contracture (clinical photos) Achondroplasia Osteogenesis_imperfecta
