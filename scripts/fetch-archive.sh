#!/usr/bin/env bash
# Downloads the originals listed in src/content/pictures.ts from Wikimedia
# Commons, one at a time, into archive-originals/ (not committed).
# Commons asks automated clients for a contact: set COMMONS_CONTACT to one.
set -euo pipefail
: "${COMMONS_CONTACT:?Set COMMONS_CONTACT to an address Wikimedia can reach you at}"
cd "$(dirname "$0")/.."
mkdir -p archive-originals

while read -r id url; do
  file="archive-originals/$id.jpg"
  [ -s "$file" ] && continue
  echo "$id"
  curl --fail --silent --show-error --max-time 120 \
    --user-agent "TimeMachineArchive/1.0 ($COMMONS_CONTACT)" --output "$file.part" "$url"
  mv "$file.part" "$file"
  sleep 5
done <<'LIST'
C-01 https://upload.wikimedia.org/wikipedia/commons/f/f5/Facade_view_of_the_former_Ilojo_Bar.jpg
C-02 https://upload.wikimedia.org/wikipedia/commons/0/0a/IlojoBAR_farview.jpg
C-05 https://upload.wikimedia.org/wikipedia/commons/1/13/Ilojo_bar_sideview.jpg
C-06 https://upload.wikimedia.org/wikipedia/commons/0/07/Ilojo_bar_sideview2.jpg
C-10 https://upload.wikimedia.org/wikipedia/commons/5/5a/Casodefernandez.jpg
C-11 https://upload.wikimedia.org/wikipedia/commons/4/47/Casadofernadezhouse.jpg
C-12 https://upload.wikimedia.org/wikipedia/commons/a/ac/An_old_Brazilian_building_at_Tinubu_square%2C_Lagos.jpg
C-13 https://upload.wikimedia.org/wikipedia/commons/d/df/Ilojo_Bar_AKA_Olaiya_House.jpg
M-1913 https://upload.wikimedia.org/wikipedia/commons/2/20/Plan_of_town_of_Lagos%2C_revised_to_January_1913._5_chains_%28330_feet%29_to_one_inch_-_btv1b53063412x.jpg
LIST
