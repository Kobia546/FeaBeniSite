# MC2G-eglise-en-ligne
Application pour mon église en ligne permettant à mon église d’exister sur les réseaux.

## Paiement par QR code

La page `/don` permet aux membres connectés de scanner les QR officiels Église, Ministère ou Radio, puis de créer un lien de paiement Jeko pour le montant choisi. Les identifiants Jeko doivent être configurés uniquement dans les variables serveur listées dans `.env.example` (jamais dans une variable `NEXT_PUBLIC_*`). La caméra du navigateur nécessite HTTPS et l’autorisation d’accès.

Appliquer la migration `supabase/migrations/20261222_add_jeko_qr_donations.sql` avant le déploiement. Les liens sont créés côté serveur et les dons restent « en attente » jusqu’à leur vérification par l’administration ; aucun retour navigateur n’est traité comme preuve de paiement. Le lecteur accepte les QR distribués connus et les anciens identifiants de section de l’application mobile. Pour décoder les QR v1.0 régénérés, renseigner `RBN_QR_SECRET_KEY` uniquement dans l’environnement serveur. La clé historique de l’application mobile étant incluse dans l’application, elle ne doit pas être considérée comme un secret ni comme une signature d’authenticité.
