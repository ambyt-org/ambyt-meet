# ambyt-Fork von Cal.diy

Fork von [calcom/cal.diy](https://github.com/calcom/cal.diy) für unsere selbst gehostete Terminbuchung.
Unsere Änderungen liegen auf dem Branch `ambyt`, `main` bleibt ein unveränderter Spiegel von upstream.

## Änderungen gegenüber upstream

| Änderung | Dateien | Warum |
|---|---|---|
| Gäste-Feld auch bei Gruppenlinks | `apps/web/modules/bookings/components/BookEventForm/BookingFields.tsx`, `packages/features/eventtypes/lib/defaultEvents.ts` (`disableGuests`) | Leads bringen oft Kollegen mit. Der Server nimmt Gäste bei Gruppenlinks schon an, nur Formular und Vorlage des Gruppen-Events blendeten das Feld aus |
| Gruppenlink übernimmt das gleichnamige Event der ersten Person | `packages/features/eventtypes/lib/dynamicGroupTemplate.ts` (neu, mit Test), `getPublicEvent.ts`, `handleNewBooking/getEventType.ts`, `RegularBookingService.ts`, `slots/util.ts`, `eventTypeRepository.ts`, `apps/web/server/lib/[user]/[type]/getServerSideProps.ts` und `event-meta/Duration.tsx` (feste Dauer statt Auswahl), `bookings-single-view.getServerSideProps.tsx` (Titel auf der Bestätigungsseite) | Cal.diy hat keine Teams. `/konrad+kerem/erstgespraech` zeigt nur Zeiten, an denen beide frei sind. Titel, Dauer und Buchungsfragen kommen aus Konrads Event `erstgespraech` |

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
