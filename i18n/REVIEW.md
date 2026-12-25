# Strings for a native speaker to check

**Updated 25 December 2026:** most of the home page was rewritten from Nathalie's V5 document, so the tables below partly describe older wording. All the new EN and NL text, the legal page included, still needs a native reader.

The English (`en.json`) and Belgian Dutch (`nl.json`, nl-BE, formal *u*) texts were written to carry the meaning and the gentle, no-pressure tone of the French source, not to follow it word for word. They have **not** been reviewed by a native speaker. This list says where a second pair of eyes matters most.

Two things stay in French by design, so they are not in this list:

- **The admin** (`/admin/`) is Nathalie's private tool.
- **Product content** (names, descriptions, categories) is typed by Nathalie in the admin and shown as she writes it. EN/NL fields in the admin would be a follow-up.

Rules the translations follow, to keep when editing: no pressure wording or stock counts (no "last one", "only N left", "laatste"); a sold piece is never "sold out" but has "found a home" / "heeft een thuis gevonden"; Dutch uses *u* throughout and Belgian words (*gsm*, *gemeente*, *KBO*, *winkelmandje*); "Fil de vie" is never translated. Keys are in `i18n/*.json`; paste a corrected text there and run `npm run test:i18n`.

Keys are shown as `group.key`, with a short excerpt for long passages (the full text is in the JSON).

## 1. Grief and ritual wording (highest priority)

| Key | FR | EN | NL | Why a native speaker should check |
|---|---|---|---|---|
| `hero.heroLede` | Honorer hier. Accueillir aujourd’hui. Créer demain. | Honour yesterday. Welcome today. Create tomorrow. | Gisteren eren. Vandaag verwelkomen. Morgen creëren. | The first words a bereaved visitor reads, Nathalie's own slogan. Keep the three short beats; check the NL word order sounds natural (alternative: "Eer gisteren. Verwelkom vandaag. Creëer morgen."). |
| `hero.heroLetterP` | Un accompagnement du deuil par l’écoute et la création, à votre rythme. | Grief support through listening and making, at your own pace. | Rouwbegeleiding door te luisteren en te creëren, op uw eigen tempo. | One line under the slogan saying plainly what Nathalie offers; her full story is in Qui je suis. Check "rouwbegeleiding" reads warm, not clinical. |
| `hero.heroAside` | Rien à réparer. Rien à presser. | Nothing to fix. Nothing to rush. | Niets te herstellen. Niets te haasten. | Short and rhythmic; "herstellen" can sound technical, "haasten" slightly archaic. |
| `piliers.pilTitle.*` | Accueillir / Honorer / Transformer | Welcome / Honour / Transform | Ontvangen / Eren / Omvormen | One-word headings that carry the whole philosophy. "Eren" and "omvormen" are my choices; "verwelkomen" or "vormgeven" may sound better. |
| `piliers.secIntro` | Le deuil ne se résout pas, il se traverse. | Grief isn't solved, it's lived through. | Rouw los je niet op, je gaat er doorheen. | Idiom ("se traverse"). The NL switches to *je* inside a sentence addressed to *u*, as a general statement; decide if it should stay. |
| `piliers.pilManifesteP` | Ce qui nous relie ne s'arrête pas avec le départ. Il change de forme. | What connects us doesn't end when someone goes. It changes shape. | Wat ons verbindt, houdt niet op wanneer iemand heengaat. Het verandert van vorm. | The site's central line. Check both for naturalness. |
| `accompagnement.accTitle` | On ne traverse pas ça en une seule fois. | You don't get through this all at once. | Hier ga je niet in één keer doorheen. | Idiom; the NL uses *je* in a generic sense (see above). |
| `accompagnement.accPromise` | Vous ne ferez pas ce chemin sans moi. | You won't walk this road without me. | U zult die weg niet zonder mij gaan. | A promise. Tone must be reassuring, not possessive. |
| `accompagnement.accBodyP1` | …ce qu'il ou elle disait vouloir faire « un jour ». Ce jour-là, il n'y a rien à décider. | …what they said they wanted to do "one day". That day, there is nothing to decide. | …wat die persoon "ooit eens" wilde doen. Die dag hoeft er niets beslist te worden. | "Un jour" is quoted from the person; "ooit eens" is my rendering. |
| `accompagnement.accBodyP2` | Le coaching, chez moi, c'est simple… | Coaching, with me, is simple… | Coaching is bij mij eenvoudig… | "Coaching" is an anglicism in all three languages; check it is the word Nathalie wants. |
| `accompagnement.accBodyP3` | …sans avoir à se regarder en face. | …without having to look each other in the eye. | …zonder elkaar recht in de ogen te moeten kijken. | The emotional centre of the method. |
| `accompagnement.accMoreListH4.*` | Déposer sa peine / Réaliser un souhait… | Setting down your pain / Fulfilling a wish… | Uw verdriet neerleggen / Een wens vervullen… | "Déposer sa peine" has no fixed idiom in EN/NL. |
| `accompagnement.accMoreListP2` | …sans avoir à être fort, sans jugement et sans conseil qu'on n'a pas demandé. | …without having to be strong, without judgement and without advice you didn't ask for. | …zonder sterk te hoeven zijn, zonder oordeel en zonder raad waar u niet om vroeg. | A promise about tone. |
| `accompagnement.accFrameLi2` | Je ne remplace ni un médecin ni un psychothérapeute… | I don't replace a doctor or a psychotherapist… | Ik vervang geen arts en geen psychotherapeut… | Professional boundary; check the wording is accurate in Belgium (who may use "psychotherapeut"). |
| `souhaits.secTitle` | Pas une urne de plus sur un meuble. *Ce qu'il aurait voulu.* | Not one more urn on a shelf. *What they would have wanted.* | Geen urn meer op een meubel. *Wat hij of zij gewild zou hebben.* | The strongest line of the home page; EN uses "shelf" instead of "piece of furniture". The NL spells out "hij of zij", which is heavier than FR. |
| `souhaits.secIntro` | Une urne classique finit souvent posée quelque part, et on ne sait plus quoi en faire. | A traditional urn often ends up put somewhere, and no one quite knows what to do with it. | Een klassieke urn belandt vaak ergens, en niemand weet nog wat ermee te doen. | Delicate: speaks of urns to bereaved people. |
| `souhaits.swSaid1` … `swSaid4` | « Elle disait toujours qu'elle reverrait la mer. »… | "She always said she'd see the sea again." … | "Ze zei altijd dat ze de zee nog eens zou zien." … | Quoted speech of the dead, with the examples' small humour ("tomates pas encore mûres"). Check each. |
| `souhaits.swMade.alorsVa` | Alors on y va. | Then let's go. | Dan gaan we. | Very short, depends on the rhythm after the pisco wish. |
| `souhaits.swAside` | L'objet reste petit. Ce qu'il porte ne l'est pas. | The object stays small. What it carries is not. | Het voorwerp blijft klein. Wat het draagt, is dat niet. | Aphorism. |
| `ceQuiReste.cqrB` | Le souvenir, noué dedans. | The memory, knotted inside it. | De herinnering, erin geknoopt. | Thread/knot metaphor ("noué"), see section 4. |
| `ceQuiReste.cqrAside` | On ne le range pas. On le pose là où l'on passe. | You don't put it away. You set it where you pass by. | Je bergt het niet op. Je zet het waar je voorbijkomt. | Generic "on": NL/EN use *je*/"you" here. |
| `ceQuiReste.cqrNext` | Lui écrire, quand ce sera le moment | Write to them, when the time comes | Een brief schrijven, wanneer het zover is | A link to the contact section. NL says "een brief" (a letter) rather than "write to them"; check it is the right meaning. |
| `rituels.secTitle` / `secIntro` | Des gestes simples, pour marquer ce qui compte. | Simple gestures, to mark what matters. | Eenvoudige gebaren, om te markeren wat telt. | "Marquer" and "geste" are idiomatic. |
| `rituels.ritH3.*` | L'au revoir / La gratitude / Les intentions | The goodbye / Gratitude / Intentions | Het afscheid / De dankbaarheid / De intenties | "Au revoir" is "see you again" in FR; "goodbye"/"afscheid" are more final. Intended? |
| `rituels.ritP1` | Dire ce qui n'a pas été dit, et laisser partir doucement. | Say what hasn't been said, and let go gently. | Zeggen wat nog niet gezegd is, en zachtjes loslaten. | Core grief wording. |
| `rituels.ritP3` | Poser ce que l'on souhaite pour la suite, pour soi et pour le lien. | Set down what you wish for what comes next, for yourself and for the bond. | Neerleggen wat u wenst voor wat volgt, voor uzelf en voor de band. | "Le lien" (the bond) is abstract; both versions are a bit stiff. |
| `ritual.thanks` | Merci {name}. J'ai bien reçu votre mot, je vous réponds moi-même. | Thank you {name}. Your note has reached me, and I'll reply myself. | Dank u wel, {name}. Ik heb uw bericht goed ontvangen, ik antwoord u zelf. | Shown after the send-message ritual, to someone who has just written something painful. Must feel human. NL comma after the name is intentional. |
| `contact.ctLetterP2` | …« je ne sais pas par où commencer » : c'est assez pour que je vous réponde. | …"I don't know where to begin": that's enough for me to reply. | …"ik weet niet waar ik moet beginnen": dat is genoeg opdat ik u antwoord. | NL "opdat ik u antwoord" is formal and slightly stiff. |
| `contact.ctCaption` | L'atelier, un mardi matin. Deux tasses, et tout le temps qu'il faut. | The workshop, on a Tuesday morning. Two cups, and all the time you need. | Het atelier, op een dinsdagochtend. Twee kopjes, en alle tijd die u nodig hebt. | Atmosphere line, a fragment. |
| `footer.ftCloseP1`, `ftCloseP2` | Vous n'avez rien à décider aujourd'hui… | You have nothing to decide today… | U hoeft vandaag niets te beslissen… | The farewell to a visitor who may leave without writing. |
| `footer.ftRegards` | Avec douceur, | Gently, | Met zachtheid, | Sign-off. "Avec douceur" has no exact EN/NL sign-off; "Gently," and "Met zachtheid," are unusual. Perhaps "Warmly," / "Warme groet,". |
| `hero.heroBtn` / `nav.book` | Réserver une séance découverte | Book an introductory session | Een kennismakingssessie boeken | "Découverte" became "introductory" / "kennismaking". Check it does not sound like a sales call. |

## 2. "Partie" and sold-out wording

FR says a sold piece is **"partie"** (gone away). EN and NL avoid "sold out" on purpose, and avoid anything that creates urgency.

| Key | FR | EN | NL | Why a native speaker should check |
|---|---|---|---|---|
| `shop.sold` | partie | found a home | heeft een thuis gevonden | A short badge on a shop card: long, especially in NL. Check it fits the card and does not sound like an adoption ad. |
| `shop.availSold` | Elle est partie. Si vous aimeriez la même, écrivez-moi : je peux en refaire une proche, jamais tout à fait pareille. | It has found a home. If you'd like one like it, write to me: I can make one close to it, never quite the same. | Het heeft een thuis gevonden. Als u graag hetzelfde zou hebben, schrijf me: ik kan er een maken die dichtbij komt, nooit helemaal hetzelfde. | "Het" (a piece, *het stuk*) is neutral. Tone should console, not sell. |
| `shop.unique`, `shop.availUnique`, `shop.madeUnique`, `cart.unique` | pièce unique : il n'y en a qu'une | one of a kind: there is only one | uniek stuk: er is er maar één | Matches the FR wording and is a fact, not a count of what is left. Confirm it does not feel like "last chance". |
| `shop.availUpTo` | Vous pouvez en prendre jusqu'à {n}. | You can take up to {n}. | U kunt er maximaal {n} nemen. | Stock limits the quantity (same as FR). Wording is neutral; check it does not sound like a warning. |
| `shop.addToCart`, `shop.addedTitle`, `shop.addedText` | Mettre de côté dans le panier / Elle vous attend… / Rien n'est encore envoyé… | Set aside in the basket / It's waiting for you… / Nothing has been sent yet… | Opzijleggen in het winkelmandje / Het wacht op u… / Er is nog niets verstuurd… | "Mettre de côté" (set aside) is soft; check it does not suggest a reservation. |
| `shop.shopHand` | Prenez votre temps. Rien ne presse ici. | Take your time. There's no hurry here. | Neem uw tijd. Hier is geen haast bij. | The shop's no-pressure promise. |

## 3. Legal notice and stand-in (`data-fill`) texts

These stay stand-ins until Nathalie gives the real facts (`boutique.html` and `index.html`, the `data-fill` markers). The translations also need a legal check, not only a language check.

| Key | FR | EN | NL | Why a native speaker should check |
|---|---|---|---|---|
| `footer.ftLegalSummary` | Mentions légales et confidentialité | Legal notice and privacy | Juridische vermeldingen en privacy | "Juridische vermeldingen" is a literal rendering; Belgian sites often say "Wettelijke vermeldingen" or "Juridische informatie". |
| `footer.ftLegalBodyP1` | Éditrice du site : Nathalie [Nom], entrepreneuse individuelle, [adresse postale], 1000 Bruxelles… | Site publisher: Nathalie [Surname], sole trader, [postal address], 1000 Brussels… | Uitgever van de site: Nathalie [Naam], zelfstandige, [postadres], 1000 Brussel… | Legal status wording ("entrepreneuse individuelle" / "sole trader" / "zelfstandige") must match her real status in Belgium. Placeholders are translated too. |
| `footer.ftLegalBodyP2` | Numéro d'entreprise (BCE)… Directrice de la publication… | Company number (BCE/KBO)… Publishing director… | Ondernemingsnummer (KBO)… Verantwoordelijke uitgever… | BCE = KBO in Dutch. "Directrice de la publication" is a French-law term; "Verantwoordelijke uitgever" is the Belgian equivalent, and there is none in EN. |
| `footer.ftLegalBodyP3` | Hébergement : [nom de l'hébergeur]… | Hosting: [host's name]… | Hosting: [naam van de host]… | Placeholders. |
| `footer.ftLegalBodyP4` | …Ce site ne dépose aucun cookie de suivi. Pour consulter ou effacer vos données, écrivez-moi. | …This site sets no tracking cookies. To see or erase your data, write to me. | …Deze site plaatst geen tracking-cookies. Om uw gegevens in te kijken of te wissen, schrijf me. | Privacy promise: have it checked against GDPR wording and what the server really stores. |
| `souhaits.swLaw` | …en Belgique, ce que l'on peut faire des cendres est encadré par la loi, et les règles varient d'une région à l'autre… | …in Belgium, what can be done with ashes is regulated by law, and the rules vary from one region to another… | …in België is wat men met as mag doen wettelijk geregeld, en de regels verschillen van gewest tot gewest… | A factual claim in a `data-fill` stand-in. The FR itself still needs confirming; EN/NL follow it. |
| `souhaits.swFurtherP` | …<data-fill>si vous le souhaitez, je pars avec vous</data-fill>… | …<data-fill>if you wish, I come with you</data-fill>… | …<data-fill>als u dat wilt, ga ik met u mee</data-fill>… | Stand-in: an offer to travel with the client. Nathalie must confirm it is real. |
| `ateliers.atFormats` | Prochaines dates : à venir. | Next dates: coming soon. | Volgende data: binnenkort. | Stand-in. |
| `accompagnement.accFirstMetaDd.tarifPreciser` | [tarif à préciser] | [fee to be confirmed] | [tarief nog te bepalen] | Stand-in. |
| `contact.ctLetterP1` | …[outil de réservation à choisir] | …[booking tool to be chosen] | …[boekingstool nog te kiezen] | Stand-in. |
| `contact.ctNoteP2`, `footer.ftPsP` | Je réponds moi-même, sous trois jours. | I reply myself, within three days. | Ik antwoord zelf, binnen drie dagen. | Stand-in promise; the e-mail address is also a stand-in. |
| `ateliers.atWhen` | Trois places par atelier, le mardi et le samedi | Three places per workshop, on Tuesdays and Saturdays | Drie plaatsen per atelier, op dinsdag en zaterdag | A fixed number of places: confirm it is true (it is not a "last places" message). |

## 4. Puns, idioms and the thread metaphor

| Key | FR | EN | NL | Why a native speaker should check |
|---|---|---|---|---|
| `footer.ftTop` | Revenir au début du fil | Back to the start of the thread | Terug naar het begin van de draad | The red thread is the site's motif (*fil de vie* = "thread of life", and also the brand name, which stays French). EN/NL "thread" / "draad" keep the image but lose the double sense of *fil* as a "line" of text. |
| `ateliers.atTitle` | Ce qu'on fabrique, à quatre mains. | What we make, four hands together. | Wat we maken, met vier handen. | Same idiom as the title of a section. |
| `ateliers.atWorkH3.vetementsRecousus` | Ses vêtements, recousus | Their clothes, sewn anew | Zijn of haar kleren, opnieuw genaaid | "Recousus" has a second meaning (mended, re-stitched). |
| `ateliers.atWorkP1` | …la lumière passe à travers, comme il faut. | …the light passes through, just as it should. | …het licht schijnt erdoor, zoals het hoort. | "Comme il faut" is a light pun on "as it needs to be". |
| `piliers.secTitle` | Accueillir, honorer, transformer. | Welcome, honour, transform. | Ontvangen, eren, omvormen. | Rhythm and rhyme of three verbs. |
| `souhaits.swMade2` | …verte comme ses tomates pas encore mûres. | …as green as his tomatoes that aren't ripe yet. | …groen als zijn tomaten die nog niet rijp zijn. | A tender, slightly funny comparison. |
| `ateliers.atKindH3.*` | Les ateliers de partage | Sharing workshops | De deelateliers | "Atelier de partage" has no natural EN/NL phrase; "sharing circles" or "praatgroepen" might be better. |
| `ateliers.atNoteH3` | Vous n'avez perdu personne ? Venez aussi. | Haven't lost anyone? Come too. | Hebt u niemand verloren? Kom toch ook. | Invitation phrased as a question. |

## 5. Dutch strings I am less sure of

| Key | NL | Concern |
|---|---|---|
| `nathalie.natTextP2` | …de urn die ze u in het funerarium aanreiken | "Funerarium" is the Belgian word; make sure the register is right. "Men mij verkocht heeft" is formal. |
| `nathalie.natTextP1` | Ik ben vierenvijftig… omwikkel het met koperfolie… soldeer het met tin | Technical terms (copper foil, solder) for glass-in-lead work: check with a craftsperson. |
| `souhaits.secTitle` | Geen urn meer op een meubel. *Wat hij of zij gewild zou hebben.* | "Hij of zij" repeated across the site; consider "die persoon" or a more neutral form. |
| `souhaits.swLaw` | …wat men met as mag doen wettelijk geregeld… | Legal register. "As" for ashes is correct but blunt. |
| `ateliers.atKindH3.ateliersPartage` | De deelateliers | Probably unnatural; see section 4. |
| `ateliers.atRowLabel` | De ateliers, zijdelings scrollen | Screen-reader label, mixes Dutch and "scrollen". |
| `ateliers.atMetaDd.terreTilleulNoyer` | Klei, lindehout of notelaar | Wood names: "lindehout" and "notelaar" (walnut). "Notenhout" may be more common. |
| `checkout.fieldLabel.ville` | Gemeente | Belgian usage (municipality) rather than "stad"; check it suits people from outside Belgium. |
| `checkout.fieldLabel1`, `checkout.fieldHint2` | Gsm-nummer (facultatief) / Als u liever hebt dat we bellen. | "Gsm" is Belgian, as requested; "facultatief" is common in Belgium. |
| `checkout.sending`, `contact.sending` | Ik verstuur… | FR "J'envoie…" is first person; NL "Ik verstuur…" is a little odd on a button. |
| `checkout.orderReassure` | Dit is geen betaling: het is een aanvraag. | Check "aanvraag" (request) is right for an order enquiry rather than "bestelling". |
| `checkout.error.*` | Schrijf uw naam, zodat ik weet aan wie ik moet antwoorden. | The imperative "Schrijf" can sound curt; "Vul uw naam in" is more usual, but the FR says "Écrivez". |
| `checkout.error.emailMissing` | Schrijf uw e-mailadres, daarlangs antwoord ik u. | "Daarlangs" is a colloquial Belgian expression in a formal register. |
| `checkout.shipFee` | {fee} verzendkosten, met opvolging | "Met opvolging" is the Belgian way to say "tracked"; check. |
| `checkout.mail.greeting`, `contact.mailSubject` | Dag Nathalie, / Een woordje van {name} | Greeting in the e-mail the visitor sends. "Dag" is informal but common. |
| `contact.contactBarLabel` | Nathalie contacteren | "Contacteren" is common in Belgium but disliked by some purists. |
| `contact.ctLetterP2` | …dat is genoeg opdat ik u antwoord. | Stiff. |
| `ritual.thanks` | Dank u wel, {name}. Ik heb uw bericht goed ontvangen, ik antwoord u zelf. | See section 1. |
| `footer.ftLegalSummary` | Juridische vermeldingen en privacy | See section 3. |
| `footer.ftRegards` | Met zachtheid, | Unusual sign-off. |
| `errors.*` (all) | e.g. "Het spijt me, dit is niet meer beschikbaar: {items}." | Server error messages, written to be short and kind. |

## 6. English strings I am less sure of

| Key | EN | Concern |
|---|---|---|
| `footer.ftRegards` | Gently, | Unusual sign-off; "Warmly," is a safer choice. |
| `accompagnement.accBodyP2` | Coaching, with me, is simple… | "Coaching" for grief work may feel too corporate in English. |
| `nav.pillars` | The 3 pillars | Fine, but "three" may read better in running text. |
| `shop.addToCart` | Set aside in the basket | "Basket" (British) was chosen for en-GB; US visitors may expect "cart". |
| `shop.sold` | found a home | Badge; check tone for a piece of jewellery. |

## 7. Intentionally identical to French

These need no translation: `meta.home.ogTitle` ("Fil de vie", the brand), `nav.menu`, `accompagnement.accFirstMetaDd.60Minutes` (EN only), `shop.photoCounter`, `cart.srItems`, `checkout.mail.line`, and `checkout.orderTotalSpan` ("Total", EN only).

## 8. Known limits (not translation problems)

- When an item has been removed from the shop, the server's list of unavailable pieces (`errors.order.unavailable`, parameter `items`) names the pieces as Nathalie typed them, and falls back to the French "une pièce retirée de la boutique" for a deleted one. That one phrase stays French in EN/NL.
- Any error without a `code` (admin-only errors, the French text from the server) is shown in French, as the fallback.
- Custom shop intro, payment and pickup texts written in the admin are shown as written, in French, to every visitor (like product text). Only empty text, or text still equal to the default in `server.js`, is translated (`shopDefaults.*`).
