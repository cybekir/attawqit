// ATTAWQIT : envoie un e-mail à tous les administrateurs quand un gestionnaire propose une mosquée.
// Secrets à définir dans Supabase (Project Settings > Edge Functions > Secrets) :
//   BREVO_API_KEY  = clé API Brevo
//   NOTIF_SENDER   = adresse expéditeur vérifiée dans Brevo (ex. kbekir@gmail.com)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    const p = await req.json();
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    const { data: admins } = await sb.from('app_admins').select('user_id');
    const emails: string[] = [];
    for (const a of admins ?? []) {
      const { data } = await sb.auth.admin.getUserById(a.user_id);
      if (data?.user?.email) emails.push(data.user.email);
    }
    if (!emails.length) return new Response('aucun administrateur', { status: 200 });

    const where = [p.city, p.country].filter(Boolean).join(', ');
    const html = `<p>Un gestionnaire propose une nouvelle mosquée.</p>
      <p><b>${p.name ?? ''}</b>${where ? ' — ' + where : ''}</p>
      <p>Connecte-toi à l’espace administrateur (section « Propositions des gestionnaires ») pour la valider ou l’effacer.</p>`;

    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': Deno.env.get('BREVO_API_KEY')!, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { email: Deno.env.get('NOTIF_SENDER')!, name: 'Attawqit' },
        to: emails.map((e) => ({ email: e })),
        subject: 'Attawqit : nouvelle proposition de mosquée',
        htmlContent: html,
      }),
    });
    return new Response(r.ok ? 'envoyé' : 'erreur Brevo', { status: r.ok ? 200 : 500 });
  } catch (e) {
    return new Response('erreur : ' + (e as Error).message, { status: 500 });
  }
});
