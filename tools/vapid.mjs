// Web Push anahtarı üretir. Çıktının TAMAMINI GitHub → Settings → Secrets → Actions → VAPID_JWK sırrına yapıştırın. Depoya YAZILMAZ.
import { genVapid } from "../bot/webpush.mjs";
console.log(JSON.stringify(genVapid()));
