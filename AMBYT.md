# ambyt-Fork von Cal.diy

Fork von [calcom/cal.diy](https://github.com/calcom/cal.diy) für unsere selbst gehostete Terminbuchung.
Unsere Änderungen liegen auf dem Branch `ambyt`, `main` bleibt ein unveränderter Spiegel von upstream.

## Änderungen gegenüber upstream

| Änderung | Dateien | Warum |
|---|---|---|
| Gäste-Feld auch bei Gruppenlinks | `apps/web/modules/bookings/components/BookEventForm/BookingFields.tsx`, `packages/features/eventtypes/lib/defaultEvents.ts` (`disableGuests`) | Leads bringen oft Kollegen mit. Der Server nimmt Gäste bei Gruppenlinks schon an, nur Formular und Vorlage des Gruppen-Events blendeten das Feld aus |
| Gruppenlink übernimmt das gleichnamige Event der ersten Person | `packages/features/eventtypes/lib/dynamicGroupTemplate.ts` (neu, mit Test), `getPublicEvent.ts`, `handleNewBooking/getEventType.ts`, `RegularBookingService.ts`, `slots/util.ts`, `eventTypeRepository.ts`, `apps/web/server/lib/[user]/[type]/getServerSideProps.ts` und `event-meta/Duration.tsx` (feste Dauer statt Auswahl), `bookings-single-view.getServerSideProps.tsx` (Titel auf der Bestätigungsseite) | Cal.diy hat keine Teams. `/konrad+kerem/erstgespraech` zeigt nur Zeiten, an denen beide frei sind. Titel, Dauer und Buchungsfragen kommen aus Konrads Event `erstgespraech` |
| Kein Google-Spam-Hinweis auf der Bestätigungsseite | `apps/web/modules/bookings/views/bookings-single-view.tsx` | Der Hinweis erschien bei jedem Gmail-Teilnehmer und verlinkte auf einen Cal.com-Blog |
| Werbung ausblenden gilt auch für Gruppenlinks | `bookings-single-view.getServerSideProps.tsx` (`getHideBranding`) | Upstream zeigt nach Gruppenbuchungen immer die Werbezeile. Ausgeblendet wird pro Person über `users.hideBranding = true` (in der Oberfläche gesperrt, direkt in der Datenbank setzen) |
| Name „ambyt“ statt Cal.diy | `Dockerfile` (`NEXT_PUBLIC_APP_NAME`), `.github/workflows/ambyt-docker.yml` | Tab-Titel und Texte zeigen ambyt |
| ambyt-Favicon | `apps/web/public/` (favicon, apple-touch-icon, android-chrome, mstile) | Aus `ambyt-website/public/favicon.svg` erzeugt. Nicht ersetzt: `mstile-310x150.png`, `safari-pinned-tab.svg` |
| Kein Cal.diy-Logo unter den Mails | `packages/emails/src/components/EmailBodyLogo.tsx` | Greift, wenn `NEXT_PUBLIC_APP_NAME=ambyt` gesetzt ist |
| Gruppenbuchung zeigt auch später den Event-Titel | `bookings-single-view.getServerSideProps.tsx`, `packages/features/bookings/lib/getUserBooking.ts` (`dynamicEventSlugRef`) | Ohne `eventTypeSlug` im Link stand dort „Group Meeting“ |
| Tab-Titel ohne leeres „\| \|“ bei Gruppenlinks | `apps/web/app/(booking-page-wrapper)/[user]/[type]/page.tsx` | Gruppenlinks haben keinen Profilnamen |
| Datenschutz-Hinweis statt Zustimmung zu Nutzungsbedingungen | `BookEventForm.tsx`, `packages/i18n/locales/{de,en}/common.json` (`ambyt_booking_privacy_notice`), `.github/workflows/ambyt-docker.yml` (`NEXT_PUBLIC_WEBSITE_PRIVACY_POLICY_URL`) | Upstream verlinkte die Texte von Cal.com unter dem Namen ambyt. Wir haben keine Nutzungsbedingungen, die Buchung braucht keine Einwilligung. Link auf ambyt.de/datenschutz/#ambyt-meet, in allen Sprachen die deutsche Seite |
| Telefonfeld startet mit +49 | `apps/web/components/phone-input/PhoneInput.tsx` (Fallback `de` statt `us`) | Das Land kommt upstream aus dem Header `x-vercel-ip-country`, den es nur bei Vercel gibt. Selbst gehostet stand deshalb immer +1 |

Alle Stellen im Code sind mit `ambyt:` kommentiert.

## Bauen

Jeder Push auf `ambyt` startet `.github/workflows/ambyt-docker.yml`: Test, dann Image nach
`ghcr.io/ambyt-org/cal-diy:ambyt-latest` und `:ambyt-<commit>`. Die Workflows von upstream sind im Fork
abgeschaltet.

## Updates von upstream holen

```bash
git fetch upstream
git checkout main && git merge --ff-only upstream/main && git push origin main
git checkout ambyt && git merge main
```

Konflikte betreffen nur die Dateien oben. Danach pushen, Image abwarten, auf der Test-Instanz prüfen.
