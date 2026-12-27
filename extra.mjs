// Prices, checklists and texts added to MoveX Clean.
export const RATE = { regular: 35, once: 40 }, MINH = 2, MAXH = 8;
// Fixed prices by size, euros. Consumer prices include VAT; office prices are without VAT, for a weekly visit.
export const BANDS = ['0–20 m²', '21–30 m²', '31–40 m²', '41–50 m²', '51–60 m²', '61–70 m²', '71–80 m²', '81–100 m²', '101–120 m²', '120+ m²'];
export const FIXED = {
  regular: [60, 60, 65, 75, 80, 90, 95, 120, 140, null],
  once: [75, 75, 85, 95, 100, 105, 115, 145, 170, null],
  moveout: [100, 120, 150, 170, 200, 220, 250, 300, 350, null],
  deep: [100, 120, 150, 170, 200, 220, 250, 300, 350, null],
  office: [35, 35, 35, 35, 65, 65, 65, 65, 85, null],
};
export const EXTRA = { oven: 30, fridge: 20, sauna: 20, balcony: 25 }, BRING = 10, VAT = 1.255;

export const X = {
  fi: {
    menu: 'Valikko', tblH: 'Kiinteä hinta koon mukaan', col: ['Koko', 'Hinta'], colH: ['Koko', 'Säännöllinen', 'Kerran'], ask: 'Tarjous', tblN: { home: 'Sis. alv. Hinta käyntiä kohden, kun välineet löytyvät kotoa.', moveout: 'Sis. alv ja siivousvälineet. Hinta koskee tyhjää asuntoa.', deep: 'Sis. alv ja siivousvälineet.', office: 'Alv 0 %. Hinta käyntiä kohden, kun siivous on viikoittain.' }, st: { home: 'Kotisiivous kiinteään hintaan alk. 60 € | Tampere, Helsinki', moveout: 'Muuttosiivous Tampere ja Helsinki, hinta alk. 100 €', deep: 'Tehosiivous Tampere ja Helsinki, hinta alk. 100 €', office: 'Toimistosiivous Tampere ja Helsinki, hinta alk. 35 €' },
    title: 'Siivouspalvelu Tampere, Helsinki, Espoo ja Vantaa | MoveX Clean',
    desc: 'Kotisiivous, muuttosiivous ja toimistosiivous kiinteään hintaan asunnon koon mukaan. Muuttosiivous alk. 100 €, kotisiivous alk. 60 €. Tampere, Helsinki, Espoo, Vantaa.',
    from: 'Kotisiivous alkaen <b>35 €/h</b>',
    svcP: 'Valitse kiinteä hinta koon mukaan tai maksa tunneittain. Hinnat sisältävät arvonlisäveron.',
    min: { home: 'Kiinteä hinta alk. 60 €', moveout: 'Kiinteä hinta alk. 100 €', deep: 'Kiinteä hinta alk. 100 €', office: 'Viikkosiivous, alv 0 %' },
    pl: { home: 'Kiinteä hinta alk. 60 € tai 35 €/h. Sis. alv.', moveout: 'Kiinteä hinta alk. 100 € tai 40 €/h. Sis. alv ja välineet.', deep: 'Kiinteä hinta alk. 100 € tai 40 €/h. Sis. alv ja välineet.', office: 'Viikkosiivous alk. 35 €/käynti, alv 0 %.' }, pr: { home: 'alk. 35 €/h', moveout: 'alk. 100 €', deep: 'alk. 100 €', office: 'alk. 35 €' },
    f: {
      refine: 'Lisätyöt ja lähtötilanne (ei pakollinen)', cond: 'Millainen lähtötilanne on?', conds: [['normal', 'Tavallinen'], ['heavy', 'Vaatii paljon työtä']],
      ex: 'Tarvitsetko lisätöitä?', exs: [['oven', 'Uuni sisältä, 30 €'], ['fridge', 'Jääkaappi sisältä, 20 €'], ['sauna', 'Sauna, 20 €'], ['balcony', 'Parveke, 25 €'], ['windows', 'Ikkunat, hinta tarjouksessa']],
      sup: 'Siivousvälineet ja aineet', sups: [['own', 'Löytyvät kotoa'], ['bring', 'Tuokaa mukaan, 10 €']], modeH: 'Valitse hinnoittelu', modes: [['fixed', 'Kiinteä hinta koon mukaan'], ['hours', 'Tunneittain']], hoursQ: 'Montako tuntia?',
      move: 'Tarvitsen myös muuton', moveNote: 'Muutolle tulee oma hinta samaan tarjoukseen.', fromA: 'Lähtöosoite', toA: 'Uusi osoite',
      small: 'Aika on varattu vasta, kun vahvistamme sen. Käytämme tietojasi vain pyyntösi hoitamiseen.', payH: 'Miten haluat jatkaa?', pays: [['quote', 'Pyydän ensin tarjouksen', 'Maksuton, ei sido sinua.'], ['after', 'Varaan ja maksan siivouksen jälkeen', 'Kortti, MobilePay, tilisiirto tai käteinen.'], ['now', 'Varaan ja maksan nyt verkossa', 'Kortti ja muut Stripen maksutavat.']], hoursL: 'Maksettavat tunnit', secure: 'Maksu tapahtuu Stripen suojatulla sivulla.', less: 'Vähennä tunti', plus: 'Lisää tunti', sumH: 'Pyyntösi', edit: 'Muuta',
    },
    js: {
      fixed: 'Kiinteä hinta', hourly: 'Tuntihinta', note: 'Sis. alv. Hinta ei muutu, kun koko ja lähtötilanne pitävät paikkansa.', noteO: 'Alv 0 %. Arvonlisäveron kanssa', noteH: 'Sis. alv. Yksi siivooja. Lyhin käynti on 2 tuntia.', incl: 'Siivousvälineet sisältyvät hintaan.', win: 'Ikkunoiden hinta kerrotaan tarjouksessa.', big: 'Näin isoon tai paljon työtä vaativaan kohteeseen teemme tarjouksen.', officeO: 'Hinta koskee viikoittaista siivousta. Muuhun rytmiin teemme tarjouksen.', start: 'Valitse palvelu ja koko, niin näet hinnan.',
      once: 'kerran', per: '/käynti', plus: 'Muutto hinnoitellaan erikseen.',
      preview: 'Tämä on esikatselu. Mitään ei lähetetty eikä maksettu.', sendBook: 'Lähetä varauspyyntö', sendPay: 'Siirry maksamaan', payGo: 'Tästä asiakas siirtyy Stripen maksusivulle:', bookH: 'Kiitos, varauspyyntö on perillä!', payDone: 'Siirryt maksuun', bookNote: 'Otamme sinuun yhteyttä ja vahvistamme ajan ja tehtävät.', toPay: 'Siirrymme Stripen maksusivulle…', payErr: 'Maksusivu ei auennut. Pyyntösi on silti perillä, ja otamme sinuun yhteyttä. Voit maksaa siivouksen jälkeen.', checkH: 'Tarkistamme maksua…', checkP: 'Tämä kestää hetken.', paidH: 'Kiitos, maksu on vastaanotettu!', paidP: 'Otamme sinuun yhteyttä ja vahvistamme ajan ja tehtävät.', lateP: 'Maksun vahvistus on vielä matkalla. Saamme siitä tiedon Stripeltä ja otamme sinuun yhteyttä.', stopH: 'Maksua ei tehty', stopP: 'Pyyntösi on meillä, ja otamme sinuun yhteyttä. Voit maksaa siivouksen jälkeen.',
    },
    doneNext: ['Käymme pyynnön läpi.', 'Saat tarjouksen, jossa on hinta ja tehtävälista.', 'Aika varataan, kun hyväksyt tarjouksen.'],
    incl: 'Mitä siivoukseen kuuluu', extraH: 'Lisätyöt', extraP: 'Valitse lisätyöt lomakkeella, niin näet hinnan heti.', notH: 'Ei kuulu siivoukseen', prepH: 'Ennen siivousta',
    rooms: {
      home: {
        r: [['Keittiö', ['Työtasot ja pöytä', 'Liesi, allas ja hana', 'Kaapinovien tahrat', 'Kodinkoneiden ulkopinnat', 'Roskien vienti']], ['Kylpyhuone ja WC', ['WC-istuin, allas ja hanat', 'Suihkun seinät ja lattia', 'Peili ja tasot', 'Lattiakaivon pinta']], ['Huoneet ja eteinen', ['Pölyt vapailta pinnoilta', 'Lattioiden imurointi ja pyyhintä', 'Ovenkahvat ja katkaisijat', 'Peilit']]],
        x: ['Uuni sisältä', 'Jääkaappi sisältä', 'Ikkunat', 'Sauna', 'Parveke', 'Kaapit sisältä'],
        n: ['Raskaiden huonekalujen siirto', 'Remontti- ja rakennuspöly', 'Tukkeutuneen viemärin avaus'],
        p: ['Kerää irtotavarat lattialta ja tasoilta.', 'Kerro lemmikeistä ja allergioista.', 'Sovi kanssamme, miten pääsemme sisään.'],
      },
      moveout: {
        r: [['Keittiö', ['Kaapit ja laatikot sisältä ja ulkoa', 'Työtasot ja välitila', 'Liesi, allas ja hana', 'Liesituulettimen ulkopinta', 'Kodinkoneiden ulkopinnat']], ['Kylpyhuone ja WC', ['WC-istuin, allas ja hanat', 'Suihkun seinät ja lattia', 'Kaapit sisältä ja ulkoa', 'Peili', 'Lattiakaivon pinta']], ['Huoneet ja eteinen', ['Komerot sisältä ja ulkoa', 'Ovet, kahvat ja katkaisijat', 'Listat ja patterien pinnat', 'Lattioiden imurointi ja pyyhintä']]],
        x: ['Uuni ja pellit sisältä', 'Jääkaappi ja pakastin sisältä', 'Ikkunat', 'Sauna', 'Parveke', 'Varasto'],
        n: ['Tavaroiden ja jätteiden poisvienti', 'Seinien maalaus ja korjaus', 'Tukkeutuneen viemärin avaus'],
        p: ['Tyhjennä asunto ja kaapit.', 'Sulata pakastin edellisenä päivänä.', 'Pidä sähköt ja vesi päällä siivouksen ajan.', 'Kysy vuokranantajalta loppusiivouksen vaatimukset.'],
      },
      deep: {
        r: [['Keittiö', ['Rasvatahrat pinnoilta ja välitilasta', 'Kaapinovet ja vetimet', 'Liesi ja liesituulettimen ulkopinta', 'Allas ja hana', 'Kodinkoneiden ulkopinnat']], ['Kylpyhuone ja WC', ['Kalkin poisto hanoista ja pinnoilta', 'Seinät ja lattia', 'WC-istuin ja allas', 'Lattiakaivon pinta']], ['Huoneet ja eteinen', ['Pölyt korkeilta pinnoilta', 'Listat ja kulmat', 'Ovet, kahvat ja katkaisijat', 'Lattioiden imurointi ja pyyhintä']]],
        x: ['Uuni ja pellit sisältä', 'Jääkaappi ja pakastin sisältä', 'Ikkunat', 'Sauna', 'Parveke', 'Kaapit sisältä'],
        n: ['Raskaiden huonekalujen siirto', 'Homeen poisto rakenteista', 'Tukkeutuneen viemärin avaus'],
        p: ['Kerro, mikä kohta vaatii eniten työtä.', 'Lähetä kuvia WhatsAppissa, jos lika on pinttynyttä.', 'Kerro lemmikeistä ja allergioista.'],
      },
      office: {
        r: [['Työtilat', ['Vapaat pöytäpinnat', 'Lattioiden imurointi ja pyyhintä', 'Ovet, kahvat ja katkaisijat', 'Roskien tyhjennys']], ['Keittiö ja taukotila', ['Tasot, allas ja hana', 'Pöydät', 'Kodinkoneiden ulkopinnat', 'Biojätteen vienti']], ['WC-tilat', ['WC-istuimet, altaat ja hanat', 'Peilit', 'Lattiat', 'Saippuan ja paperin täyttö']]],
        x: ['Ikkunat', 'Jääkaappi sisältä', 'Neuvotteluhuoneiden lasiseinät', 'Lattioiden peruspesu'],
        n: ['Tietokoneiden ja laitteiden puhdistus', 'Papereiden ja asiakirjojen siirtäminen'],
        p: ['Kerro tilan koko, WC-tilojen määrä ja toivotut päivät.', 'Sovi kanssamme kulkuluvista ja hälytyksestä.'],
      },
    },
    trustH: 'Tyytyväisyys­lupaus', trustL: 'Haluamme, että olet tyytyväinen lopputulokseen. Jos jokin kohta ei vastaa sovittua, siivoamme sen uudelleen maksutta.', trustSteps: [['Kerro meille', 'Lähetä viesti ja kuva mieluiten 24 tunnin kuluessa.'], ['Sovimme ajan', 'Tulemme takaisin sinulle sopivana aikana.'], ['Viimeistelemme työn', 'Uusintasiivous ei maksa sinulle mitään.']], trustP: 'Tämä lupaus ei rajoita lakiin perustuvia oikeuksiasi.',
    tre: { path: '/siivouspalvelu-tampere/', t: 'Siivouspalvelu Tampere: kiinteät hinnat koon mukaan | MoveX Clean', d: 'Siivouspalvelu Tampereella ja lähikunnissa. Kotisiivous alk. 60 €, muuttosiivous alk. 100 €, sis. alv. Katso hinta neliöiden mukaan ja varaa verkossa.', h: 'Siivouspalvelu Tampereella', n: 'Siivouspalvelu Tampere',
      p: 'MoveX Clean on tamperelainen siivouspalvelu. Siivoamme kodit, muuttoasunnot ja toimistot Tampereella, Nokialla, Pirkkalassa, Ylöjärvellä, Lempäälässä ja Kangasalla. Näet hinnan heti asunnon koon mukaan.', from: 'Kotisiivous alkaen <b>35 €/h</b>', alt: 'Kodin imurointi',
      th: ['Koko', 'Kotisiivous, säännöllinen', 'Kotisiivous, kerran', 'Muuttosiivous'], tn: 'Hinnat sisältävät arvonlisäveron. Muuttosiivoukseen tuomme välineet ja aineet, ja ne kuuluvat hintaan.',
      q: [['Paljonko muuttosiivous maksaa Tampereella?', 'Kiinteä hinta alkaa 100 eurosta. Esimerkiksi 41–50 m² tyhjän asunnon muuttosiivous maksaa 170 € ja 71–80 m² asunnon 250 €. Hinta sisältää arvonlisäveron ja siivousvälineet. Uunin ja jääkaapin sisäpuolen siivous on lisätyö.'], ['Paljonko kotisiivous maksaa Tampereella?', 'Säännöllinen kotisiivous maksaa 35 €/h tai kiinteästi alk. 60 € käyntiä kohden. Kertasiivous maksaa 40 €/h tai kiinteästi alk. 75 €.'], ['Voinko tilata muuton ja loppusiivouksen samalla kertaa?', 'Kyllä. Rastita lomakkeella, että tarvitset myös muuton. MoveX kuljettaa tavarat ja siivoaa vanhan asunnon, ja saat molemmille oman hinnan samassa tarjouksessa.']] },
    areaH: 'Palvelualue', areas: [['Tampereen seutu', 'Tampere, Nokia, Pirkkala, Ylöjärvi, Lempäälä ja Kangasala'], ['Pääkaupunkiseutu', 'Helsinki, Espoo ja Vantaa']],
    faqCost: 'Voit valita kiinteän hinnan koon mukaan tai maksaa tunneittain. Säännöllinen kotisiivous maksaa 35 €/h, muut kotien siivoukset 40 €/h. Kiinteä hinta alkaa 60 eurosta kotisiivouksessa ja 100 eurosta muuttosiivouksessa. Hinnat sisältävät arvonlisäveron. Toimistojen hinnat ilmoitamme ilman arvonlisäveroa.',
    faqEst: ['Voiko kiinteä hinta muuttua?', 'Ei, kun kohteen koko ja lähtötilanne vastaavat ilmoittamiasi tietoja. Jos paikalla on selvästi enemmän työtä, kerromme siitä ja sovimme hinnasta ennen aloittamista.'],
    faqPay: ['Miten maksan?', 'Maksa verkossa varauksen yhteydessä tai vasta siivouksen jälkeen kortilla, MobilePaylla, tilisiirrolla tai käteisellä. Jos perut viimeistään 48 tuntia ennen, palautamme verkkomaksun kokonaan.'],
    faqSup: 'Muuttosiivoukseen ja tehosiivoukseen tuomme välineet ja aineet, ja ne sisältyvät kiinteään hintaan. Kotisiivouksessa käytämme kotisi välineitä, tai tuomme omamme 10 eurolla. Kerro, jos kotona on allergioita.',
    faqCan: 'Kyllä. Siirto ja peruutus ovat maksuttomia, kun ilmoitat viimeistään 48 tuntia ennen sovittua aikaa. Myöhemmän peruutuksen ehdot kerrotaan tarjouksessa.',
    privPay: 'Stripe käsittelee verkkomaksun. Emme näe emmekä tallenna korttisi tietoja.', privAdd: 'Laskemme kävijämäärät Cloudflare Web Analytics -palvelulla. Se ei käytä evästeitä.',
    terms: { path: '/ehdot/', n: 'Ehdot', t: 'Ehdot | MoveX Clean', d: 'Siivouksen hinta, varaus, peruutus ja reklamaatio selkeästi.', b: `<h1>Siivouksen ehdot</h1><p>Tässä on tärkein, mitä sinun kannattaa tietää ennen tilaamista.</p>
<h2>Palveluntarjoaja</h2><p>MoveX Logistics (MoveX Clean), Y-tunnus 3615629-3. Insinöörinkatu 60 A, Tampere. clean@movexlogistics.fi, +358 41 328 6939.</p>
<h2>Tarjous ja varaus</h2><p>Tarjouspyyntö on maksuton eikä sido sinua. Tarjouksessa on hinta, tehtävät ja ajankohta. Varaus syntyy, kun hyväksyt tarjouksen ja vahvistamme ajan.</p>
<h2>Hinta</h2><p>Kuluttajahinnat sisältävät arvonlisäveron. Toimistojen hinnat ilmoitetaan ilman arvonlisäveroa. Kiinteä hinta perustuu ilmoittamaasi kokoon, tavalliseen lähtötilanteeseen ja valitsemiisi lisätöihin. Tuntihinta koskee yhtä siivoojaa, ja lyhin käynti on 2 tuntia. Jos työtä on selvästi ilmoitettua enemmän, sovimme hinnasta kanssasi ennen aloittamista.</p>
<h2>Maksaminen</h2><p>Voit maksaa verkossa varauksen yhteydessä tai siivouksen jälkeen. Verkkomaksun käsittelee Stripe. Palautamme verkkomaksun kokonaan, jos perut viimeistään 48 tuntia ennen sovittua aikaa tai emme voi ottaa työtä vastaan.</p>
<h2>Siirto ja peruutus</h2><p>Voit siirtää tai perua ajan maksutta viimeistään 48 tuntia ennen sovittua aikaa. Myöhemmän peruutuksen ehdot kerrotaan tarjouksessa.</p>
<h2>Kuluttajan peruuttamisoikeus</h2><p>Jos tilaat verkossa, puhelimitse tai viestillä, voit perua sopimuksen 14 päivän kuluessa sen tekemisestä. Jos haluat siivouksen jo tänä aikana, pyydämme siihen nimenomaisen suostumuksesi. Jos perut työn alettua, maksat jo tehdystä osuudesta. Oikeus päättyy, kun siivous on pyynnöstäsi tehty kokonaan. Peruutukseen riittää viesti osoitteeseen clean@movexlogistics.fi.</p>
<h2>Jos jokin meni pieleen</h2><p>Kerro meille mieluiten 24 tunnin kuluessa ja liitä mukaan kuva. Siivoamme kohdan uudelleen maksutta. Tämä ei rajoita lakiin perustuvia oikeuksiasi.</p>` },
  },
  en: {
    menu: 'Menu', tblH: 'Fixed price by size', col: ['Size', 'Price'], colH: ['Size', 'Regular', 'Once'], ask: 'Quote', tblN: { home: 'VAT included. Price per visit when the equipment is already there.', moveout: 'VAT and equipment included. The price is for an empty home.', deep: 'VAT and equipment included.', office: 'Excluding VAT. Price per visit for weekly cleaning.' }, st: { home: 'Home cleaning at a fixed price from €60 | Tampere, Helsinki', moveout: 'Move-out cleaning Tampere and Helsinki, from €100', deep: 'Deep cleaning Tampere and Helsinki, from €100', office: 'Office cleaning Tampere and Helsinki, from €35' },
    title: 'Cleaning service in Tampere, Helsinki, Espoo and Vantaa | MoveX Clean',
    desc: 'Home, move-out and office cleaning at a fixed price by size. Move-out cleaning from €100, home cleaning from €60. Tampere, Helsinki, Espoo, Vantaa.',
    from: 'Home cleaning from <b>€35/h</b>',
    svcP: 'Choose a fixed price by size or pay by the hour. Prices include VAT.',
    min: { home: 'Fixed price from €60', moveout: 'Fixed price from €100', deep: 'Fixed price from €100', office: 'Weekly visit, excluding VAT' },
    pl: { home: 'Fixed price from €60, or €35/h. VAT included.', moveout: 'Fixed price from €100, or €40/h. VAT and equipment included.', deep: 'Fixed price from €100, or €40/h. VAT and equipment included.', office: 'Weekly cleaning from €35 per visit, excluding VAT.' }, pr: { home: 'from €35/h', moveout: 'from €100', deep: 'from €100', office: 'from €35' },
    f: {
      refine: 'Extras and condition (optional)', cond: 'What condition is it in?', conds: [['normal', 'Normal'], ['heavy', 'Needs a lot of work']],
      ex: 'Do you need any extras?', exs: [['oven', 'Inside the oven, €30'], ['fridge', 'Inside the fridge, €20'], ['sauna', 'Sauna, €20'], ['balcony', 'Balcony, €25'], ['windows', 'Windows, price in the quote']],
      sup: 'Cleaning equipment and products', sups: [['own', 'Already there'], ['bring', 'Bring them, €10']], modeH: 'Choose your pricing', modes: [['fixed', 'Fixed price by size'], ['hours', 'By the hour']], hoursQ: 'How many hours?',
      move: 'I also need movers', moveNote: 'The move gets its own price in the same quote.', fromA: 'Current address', toA: 'New address',
      small: 'Your time is booked only once we confirm it. We use your details only to handle your request.', payH: 'How would you like to continue?', pays: [['quote', 'Get a quote first', 'Free, with no commitment.'], ['after', 'Book and pay after the cleaning', 'Card, MobilePay, bank transfer or cash.'], ['now', 'Book and pay online now', 'Card and other Stripe payment methods.']], hoursL: 'Hours to pay', secure: 'You pay on the secure Stripe page.', less: 'One hour less', plus: 'One hour more', sumH: 'Your request', edit: 'Change',
    },
    js: {
      fixed: 'Fixed price', hourly: 'Hourly price', note: 'VAT included. The price stays the same when the size and condition are as you told us.', noteO: 'Excluding VAT. With VAT', noteH: 'VAT included. One cleaner. The shortest visit is 2 hours.', incl: 'Cleaning equipment is included.', win: 'The quote gives the price for windows.', big: 'We make a quote for a place this large or in need of a lot of work.', officeO: 'The price is for weekly cleaning. We make a quote for other schedules.', start: 'Choose a service and size to see the price.',
      once: 'once', per: '/visit', plus: 'The move is priced separately.',
      preview: 'This is a preview. Nothing was sent or paid.', sendBook: 'Send booking request', sendPay: 'Go to payment:', payGo: 'From here the customer goes to the Stripe payment page:', bookH: 'Thank you, we got your booking request!', payDone: 'Taking you to payment', bookNote: 'We will contact you to confirm the time and the tasks.', toPay: 'Taking you to the Stripe payment page…', payErr: 'The payment page did not open. We still have your request and will contact you. You can pay after the cleaning.', checkH: 'Checking your payment…', checkP: 'This takes a moment.', paidH: 'Thank you, we received your payment!', paidP: 'We will contact you to confirm the time and the tasks.', lateP: 'The payment confirmation is still on its way. Stripe will tell us, and we will contact you.', stopH: 'No payment was made', stopP: 'We have your request and will contact you. You can pay after the cleaning.',
    },
    doneNext: ['We go through your request.', 'You get a quote with the price and the task list.', 'The time is booked once you accept the quote.'],
    incl: 'What the cleaning includes', extraH: 'Extras', extraP: 'Choose extras in the form to see the price at once.', notH: 'Not included', prepH: 'Before the cleaning',
    rooms: {
      home: {
        r: [['Kitchen', ['Worktops and table', 'Hob, sink and tap', 'Marks on cupboard doors', 'Outside of appliances', 'Taking out the rubbish']], ['Bathroom and toilet', ['Toilet, basin and taps', 'Shower walls and floor', 'Mirror and shelves', 'Surface of the floor drain']], ['Rooms and hallway', ['Dusting clear surfaces', 'Vacuuming and mopping floors', 'Door handles and switches', 'Mirrors']]],
        x: ['Inside the oven', 'Inside the fridge', 'Windows', 'Sauna', 'Balcony', 'Inside cupboards'],
        n: ['Moving heavy furniture', 'Renovation and construction dust', 'Unblocking drains'],
        p: ['Pick up loose items from floors and surfaces.', 'Tell us about pets and allergies.', 'Agree with us on how we get in.'],
      },
      moveout: {
        r: [['Kitchen', ['Cupboards and drawers inside and out', 'Worktops and splashback', 'Hob, sink and tap', 'Outside of the cooker hood', 'Outside of appliances']], ['Bathroom and toilet', ['Toilet, basin and taps', 'Shower walls and floor', 'Cupboards inside and out', 'Mirror', 'Surface of the floor drain']], ['Rooms and hallway', ['Wardrobes inside and out', 'Doors, handles and switches', 'Skirting boards and radiator surfaces', 'Vacuuming and mopping floors']]],
        x: ['Inside the oven and trays', 'Inside the fridge and freezer', 'Windows', 'Sauna', 'Balcony', 'Storage room'],
        n: ['Removing belongings and waste', 'Painting and repairing walls', 'Unblocking drains'],
        p: ['Empty the home and the cupboards.', 'Defrost the freezer the day before.', 'Keep electricity and water on during the cleaning.', 'Ask your landlord what the final cleaning must cover.'],
      },
      deep: {
        r: [['Kitchen', ['Grease on surfaces and splashback', 'Cupboard doors and handles', 'Hob and outside of the cooker hood', 'Sink and tap', 'Outside of appliances']], ['Bathroom and toilet', ['Limescale on taps and surfaces', 'Walls and floor', 'Toilet and basin', 'Surface of the floor drain']], ['Rooms and hallway', ['Dust on high surfaces', 'Skirting boards and corners', 'Doors, handles and switches', 'Vacuuming and mopping floors']]],
        x: ['Inside the oven and trays', 'Inside the fridge and freezer', 'Windows', 'Sauna', 'Balcony', 'Inside cupboards'],
        n: ['Moving heavy furniture', 'Removing mould from structures', 'Unblocking drains'],
        p: ['Tell us which area needs the most work.', 'Send photos on WhatsApp if the dirt is stubborn.', 'Tell us about pets and allergies.'],
      },
      office: {
        r: [['Work areas', ['Clear desk surfaces', 'Vacuuming and mopping floors', 'Doors, handles and switches', 'Emptying bins']], ['Kitchen and break room', ['Worktops, sink and tap', 'Tables', 'Outside of appliances', 'Taking out food waste']], ['Toilets', ['Toilets, basins and taps', 'Mirrors', 'Floors', 'Refilling soap and paper']]],
        x: ['Windows', 'Inside the fridge', 'Glass walls in meeting rooms', 'Deep cleaning of floors'],
        n: ['Cleaning computers and devices', 'Moving papers and documents'],
        p: ['Tell us the size, the number of toilets and the days you prefer.', 'Agree with us on access and the alarm.'],
      },
    },
    trustH: 'Our satisfaction promise', trustL: 'We want you to be happy with the result. If any part is not as agreed, we clean it again for free.', trustSteps: [['Tell us', 'Send a message and a photo, preferably within 24 hours.'], ['We agree on a time', 'We come back when it suits you.'], ['We put it right', 'The second cleaning costs you nothing.']], trustP: 'This promise does not limit your legal rights.',
    tre: { path: '/en/cleaning-tampere/', t: 'Cleaning service in Tampere: fixed prices by size | MoveX Clean', d: 'Cleaning service in Tampere and nearby towns. Home cleaning from €60, move-out cleaning from €100, VAT included. See the price by size and book online.', h: 'Cleaning service in Tampere', n: 'Cleaning in Tampere',
      p: 'MoveX Clean is a cleaning service based in Tampere. We clean homes, move-out flats and offices in Tampere, Nokia, Pirkkala, Ylöjärvi, Lempäälä and Kangasala. You see the price at once by the size of the place.', from: 'Home cleaning from <b>€35/h</b>', alt: 'Vacuuming a home',
      th: ['Size', 'Home, regular', 'Home, once', 'Move-out'], tn: 'Prices include VAT. We bring the equipment and products for move-out cleaning, and they are included in the price.',
      q: [['How much does move-out cleaning cost in Tampere?', 'The fixed price starts at €100. For example, an empty 41–50 m² flat costs €170 and a 71–80 m² flat €250. The price includes VAT and equipment. Cleaning inside the oven and fridge is an extra.'], ['How much does home cleaning cost in Tampere?', 'Regular home cleaning is €35/h or a fixed price from €60 per visit. One-off cleaning is €40/h or a fixed price from €75.'], ['Can I order the move and the final cleaning together?', 'Yes. Tick in the form that you also need movers. MoveX moves your things and cleans the old home, and you get a separate price for each in the same quote.']] },
    areaH: 'Service area', areas: [['Tampere region', 'Tampere, Nokia, Pirkkala, Ylöjärvi, Lempäälä and Kangasala'], ['Helsinki region', 'Helsinki, Espoo and Vantaa']],
    faqCost: 'You can choose a fixed price by size or pay by the hour. Regular home cleaning is €35/h and other home services €40/h. Fixed prices start at €60 for home cleaning and €100 for move-out cleaning. Prices include VAT. Office prices are shown without VAT.',
    faqEst: ['Can the fixed price change?', 'No, when the size and condition are as you told us. If there is clearly more work on site, we tell you and agree on the price before starting.'],
    faqPay: ['How do I pay?', 'Pay online when you book, or after the cleaning by card, MobilePay, bank transfer or cash. If you cancel at least 48 hours before, we refund the online payment in full.'],
    faqSup: 'We bring the equipment and products for move-out and deep cleaning, and they are included in the fixed price. For home cleaning we use what you have, or bring ours for €10. Tell us if anyone at home has allergies.',
    faqCan: 'Yes. Moving or cancelling is free when you tell us at least 48 hours before the agreed time. The quote gives the terms for later cancellations.',
    privPay: 'Stripe processes online payments. We do not see or store your card details.', privAdd: 'We count visits with Cloudflare Web Analytics. It uses no cookies.',
    terms: { path: '/en/terms/', n: 'Terms', t: 'Terms | MoveX Clean', d: 'Price, booking, cancellation and complaints in plain words.', b: `<h1>Cleaning terms</h1><p>The main things to know before you order.</p>
<h2>Service provider</h2><p>MoveX Logistics (MoveX Clean), Business ID 3615629-3. Insinöörinkatu 60 A, Tampere. clean@movexlogistics.fi, +358 41 328 6939.</p>
<h2>Quote and booking</h2><p>A quote request is free and does not commit you. The quote shows the price, the tasks and the time. The booking is made when you accept the quote and we confirm the time.</p>
<h2>Price</h2><p>Consumer prices include VAT. Office prices are shown without VAT. The fixed price is based on the size you give, a normal condition and the extras you choose. The hourly price is for one cleaner, and the shortest visit is 2 hours. If there is clearly more work than you told us, we agree on the price with you before starting.</p>
<h2>Payment</h2><p>You can pay online when you book, or after the cleaning. Stripe processes online payments. We refund the online payment in full if you cancel at least 48 hours before the agreed time or if we cannot take the job.</p>
<h2>Moving or cancelling a time</h2><p>You can move or cancel for free at least 48 hours before the agreed time. The quote gives the terms for later cancellations.</p>
<h2>Consumer right of withdrawal</h2><p>If you order online, by phone or by message, you can withdraw from the contract within 14 days of making it. If you want the cleaning during that time, we ask for your express consent. If you withdraw after the work has started, you pay for the part already done. The right ends once the cleaning has been fully carried out at your request. A message to clean@movexlogistics.fi is enough.</p>
<h2>If something went wrong</h2><p>Tell us, preferably within 24 hours, and add a photo. We clean that part again for free. This does not limit your legal rights.</p>` },
  },
};
