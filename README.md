# Arabic Professor Prep

Update files for the Arabic Professor Prep Android app. The app reads `version.json`, then downloads `index.html` (screens and questions) or `ArabicProfessorPrep.apk` (only when `apk` is higher than the installed version).

To release: raise `src/app/ui_version.txt`. If Android code changed, also raise `versionCode` to the same number. Run `src/mk.sh` and copy its three output files to the top of this branch. Both files must be signed with the original app key, which is not stored here.
