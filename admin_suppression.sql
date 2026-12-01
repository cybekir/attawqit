-- ATTAWQIT : l'administrateur du site peut supprimer une mosquée
-- À exécuter dans Supabase > SQL Editor (peut être relancé sans risque)
drop policy if exists "admin supprime les mosquees" on mosques;
create policy "admin supprime les mosquees" on mosques
  for delete using (is_app_admin());
