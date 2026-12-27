import type { LandingPage } from './landing';

type Guide = LandingPage & { enPath: string; areas: string[] };
type Pair = [fi: string, en: string];
const pair = ([fi, en]: Pair) => ({ fi, en });
const section = (heading: string, ...paragraphs: string[]) => ({ heading, paragraphs });
const question = (q: string, a: string) => ({ q, a });

// Each route has a single bilingual pair. Both directions have their own practical advice.
function route(slug: string, city: string, to: string, from: string, intro: Pair,
  outbound: Pair, inbound: Pair, q: Pair, a: Pair): Guide {
  const name = 'Tampere–' + city;
  return {
    path: '/muutto-tampere-' + slug, enPath: '/en/moving-tampere-' + slug,
    area: true, areas: ['Tampere', city],
    navLabel: pair(['Muutto ' + name, 'Moving ' + name]),
    title: pair(['Muutto ' + name + ' molempiin suuntiin | MoveX', 'Moving between Tampere and ' + city + ' | MoveX']),
    description: pair([
      'Muutto Tampereelta ' + to + ' tai ' + from + ' Tampereelle. Pyydä kiinteä hinta kuljetukselle ja tarvitsemallesi kantoavulle.',
      'Moving from Tampere to ' + city + ' or from ' + city + ' to Tampere? Get a fixed quote for your van, driver and the carrying help you need.',
    ]),
    h1: pair(['Muutto ' + name, 'Moving between Tampere and ' + city]),
    intro: pair(intro),
    sections: {
      fi: [
        section('Muutto Tampereelta ' + to, outbound[0]),
        section('Muutto ' + from + ' Tampereelle', inbound[0]),
        section('Mitä kiinteään hintaan kuuluu?', 'Tarjous kattaa sovitun kuljetuksen, polttoaineen, kuorman kiinnityksen ja sovitun kantoavun. Hinta sisältää arvonlisäveron. Kerro, jos tarvitset kantajia vain toisessa päässä.'),
      ],
      en: [
        section('Moving from Tampere to ' + city, outbound[1]),
        section('Moving from ' + city + ' to Tampere', inbound[1]),
        section('What does the fixed price cover?', 'Your quote includes the agreed transport, fuel, securing the load, any carrying help agreed in advance and VAT. Tell us if you only need movers at one end.'),
      ],
    },
    faq: {
      fi: [question(q[0], a[0]), question('Varaanko ajan lomakkeella?', 'Lomakkeella pyydät maksuttoman tarjouksen. Sovimme hinnasta ja ajankohdasta kanssasi ennen varauksen vahvistamista.')],
      en: [question(q[1], a[1]), question('Does the form reserve a time?', 'The form requests a free quote. We agree on the price and timing with you before confirming the booking.')],
    },
  };
}

export const routesFromTampere = [
  route('espoo', 'Espoo', 'Espooseen', 'Espoosta',
    ['Muutatko opiskelijahuoneeseen Otaniemeen vai koko perheen kanssa Espoosta Tampereelle? Kerro, mitä pakettiautoon tulee ja mitä viet itse. Saat kiinteän hinnan omalle kuormallesi.',
     'Moving into a student room in Otaniemi or taking a family home from Espoo to Tampere? List what goes in the van and what travels with you so we can quote a fixed price for your load.'],
    ['Jos saat avaimet Tapiolasta mutta uusi koti on Matinkylässä, kerro molemmat paikat ja avainten noutoaika. Voit myös hakea avaimet itse sillä aikaa, kun tavaroita lastataan Tampereella, jos joku jää näyttämään mukaan lähtevät tavarat.',
     'Picking up keys in Tapiola for a flat in Matinkylä? Give us the handover time and both locations. If someone stays to show us what to load in Tampere, you could collect the keys while we load.'],
    ['Jos haemme tavarat Leppävaarasta ja lisäksi sängyn toisesta osoitteesta, ilmoita kummankin noudon aikaikkuna. Kerro, onko sänky jo purettu ja kuka avaa oven Tampereella.',
     'If we collect your belongings in Leppävaara and a bed at another address, list both collection windows. Tell us if the bed is dismantled and who can open the door in Tampere.'],
    ['Voiko mukaan ottaa uuden huonekalun Espoosta?', 'Can you collect new furniture in Espoo along the way?'],
    ['Kysy lisänoutoa ennen hinnan sopimista. Lähetä noutopaikka, pakkausten mitat ja aikaisin mahdollinen noutoaika.', 'Ask before agreeing on the price. Include the collection point, package dimensions and the earliest pickup time.']),
  route('vantaa', 'Vantaa', 'Vantaalle', 'Vantaalta',
    ['Onko muutto Tampereen ja Vantaan välillä sidottu hissivaraukseen tai varaston aukioloon? Kerro tärkein kellonaika jo tarjouspyynnössä. Suunnittelemme kuormauksen sen mukaan.',
     'Is your Tampere–Vantaa move tied to a lift reservation or a storage access window? Include the time that matters most in your fixed-price request so we can plan loading around it.'],
    ['Jos purku Tikkurilassa onnistuu vain tietyn sisäänkäynnin kautta, merkitse rapun lisäksi ajoreitti ja kävelymatka ovelle. Kerro, mihin asti hissi on varattu ja voiko joku ottaa kuorman vastaan jo ennen omaa saapumistasi.',
     'If your building in Tikkurila has a separate unloading entrance, include the approach and the distance to the door. Tell us when your lift slot ends and whether someone can receive the load before you arrive.'],
    ['Kun tavaraa on sekä Myyrmäen asunnossa että erillisessä varastossa, tee kaksi lyhyttä listaa. Merkitse, kummasta noudetaan ensin ja mitkä tavarat on saatava Tampereella ulos autosta ensimmäisinä.',
     'For a flat in Myyrmäki and a separate storage unit, make a short list for each. Tell us which stop comes first and which items should come off the van first in Tampere.'],
    ['Miten ilmoitan varaston kulkutiedot?', 'How do I describe storage access?'],
    ['Kerro aukioloaika, lastauspaikka ja kuka päästää meidät sisään. Älä kirjoita ovikoodeja tarjouspyyntöön.', 'Give opening hours, the loading point and who will let us in. Leave access codes out of the quote request.']),
  route('kuopio', 'Kuopio', 'Kuopioon', 'Kuopiosta',
    ['Tampereen ja Kuopion välisen muuton hinta riippuu erityisesti siitä, mahtuuko kaikki yhteen kuormaan. Mittaa ensin suurin huonekalu ja laske mukaan myös varaston tavarat.',
     'For a move between Tampere and Kuopio, fitting everything in one load can make a big difference to the fixed price. Measure your largest piece of furniture and include stored items in the count.'],
    ['Kun muutat esimerkiksi Hervannasta Savilahteen, tarkista ennen lähtöä, mitä uudessa asunnossa on jo valmiina. Sängyn runko ja patja vievät eri määrän tilaa. Kerro kummankin mitat sekä se, saako rungon osiin.',
     'Moving from Hervanta to Savilahti? Check what the new flat already has. A mattress and a bed frame take up space in different ways. List both sizes and whether the frame comes apart.'],
    ['Jos lähtö on Saaristokaupungista ja tavaroita on kahdessa kerroksessa, erottele yläkerran raskaat kalusteet. Mittaa myös portaikon mutka. Tampereen päässä tarkista hissin oven leveys ennen kuin päätät, voiko sohvan jättää kokonaiseksi.',
     'For a two-storey home in Saaristokaupunki, flag heavy upstairs items and measure the turn on the stairs. Check the lift doorway in Tampere before deciding whether the sofa can travel in one piece.'],
    ['Miten arvioitte, riittääkö yksi kuorma?', 'How do you check if one load is enough?'],
    ['Kerro laatikoiden määrä ja suurten tavaroiden mitat. Voit lähettää kuvia WhatsAppissa. Varmistamme tilan ja painon ennen sopimista.', 'List box counts and furniture dimensions. You can also send photos on WhatsApp. We check both space and weight before agreeing on the move.']),
  route('jyvaskyla', 'Jyväskylä', 'Jyväskylään', 'Jyväskylästä',
    ['Opiskelijan muutto Kortepohjaan ja perheen muutto Jyväskylästä Tampereelle vaativat eri määrän kantoapua. Kerro, ketkä pääsevät auttamaan kummassakin osoitteessa, niin saat kiinteän tarjouksen.',
     'A student move to Kortepohja and a family move from Jyväskylä to Tampere need different amounts of help. Tell us who can carry at each address for a fixed quote.'],
    ['Jos viet vain yhden huoneen tavarat, laske mukaan työtuoli, polkupyörä ja mahdollinen näyttö. Jos ystävät auttavat Tampereella, mutta Jyväskylässä olet yksin, mainitse se. Suunnittelemme purun erikseen.',
     'For a room move, remember the desk chair, bicycle and monitor. If friends can help in Tampere but you will be alone in Jyväskylä, say so. We can plan unloading separately.'],
    ['Kun kaksi opiskelijaa muuttaa samasta asunnosta eri osoitteisiin Tampereelle, merkitse laatikot määränpään mukaan. Kerro jo tarjouspyynnössä molemmat osoitteet sekä ajat, jolloin avaimet saa.',
     'If two flatmates are leaving one home for separate addresses in Tampere, label each box by destination. Include both drop-offs and the key collection times in the request.'],
    ['Miten merkitsen toisen purkupaikan?', 'Where do I put a second drop-off?'],
    ['Kirjoita pääosoite kohdekenttään ja toinen osoite tavaralistan alkuun. Varmista, että molemmat pysähdykset ovat tarjouksessa.', 'Enter the main destination in the address field and put the second stop at the top of the items list. Check that the quote includes both.']),
  route('mikkeli', 'Mikkeli', 'Mikkeliin', 'Mikkelistä',
    ['Muutatko Tampereelta Mikkelin keskustaan vai vietkö osan kodin tavaroista kauemmas taajamasta? Tarkka osoite ja tieto siitä, mihin pakettiauton saa, auttavat meitä antamaan kiinteän hinnan.',
     'Moving from Tampere into central Mikkeli or taking part of your household to a home further out? Give the exact destination and tell us how close a van can get for a fixed quote.'],
    ['Jos viimeinen osuus kulkee yksityistietä, tarkista kääntöpaikka ja kerro mahdollisesta puomista. Jos autolta on matkaa ulko-ovelle, arvioi matka metreinä. Kuva pihasta auttaa, jos sisäänkäynti on hankala löytää.',
     'If the last stretch is on a private road, check where the van can turn and mention any gate. Estimate the walk to the door in metres. A photo of the yard can help us find the right entrance.'],
    ['Kun osa tavaroista jää Mikkeliin, merkitse mukaan lähtevät huonekalut ennen lastausta. Jos tavaraa on myös ulkovarastossa, kerro sen sijainti ja mainitse pitkät esineet, kuten hyllylevyt ja puutarhapöytä.',
     'For a partial move, mark the furniture leaving Mikkeli before loading starts. If there is a separate shed, tell us where it is and list long items such as shelf panels and a garden table.'],
    ['Voinko pyytää tarjouksen vain muutamalle kalusteelle?', 'Can I ask for a price for just a few pieces?'],
    ['Kyllä. Lähetä tavaroiden mitat, nouto- ja toimituspaikat sekä mahdolliset päivät. Tarkistamme sopivan kuljetusajan.', 'Yes. Include dimensions, pickup and delivery points and possible dates. We will check when we can make the trip.']),
  route('lahti', 'Lahti', 'Lahteen', 'Lahdesta',
    ['Muutossa Tampereen ja Lahden välillä avainten vaihto ja lastaus kannattaa sovittaa yhteen. Jos vanha koti pitää luovuttaa tiettyyn aikaan, ilmoita se ensin. Saat tarjouksen koko sovitulle matkalle.',
     'When moving between Tampere and Lahti, plan loading around your key handover. If you have a deadline for leaving your old home, include that first when asking for a fixed quote.'],
    ['Jos saat avaimet Lahden keskustasta ja uusi koti on esimerkiksi Mukkulassa, kerro, haetko avaimet itse. Jos nouto vie aikaa, nimeä tarvittaessa toinen henkilö avaamaan ovi tai sovi myöhemmästä lastauksesta Tampereella.',
     'If you pick up keys in central Lahti for a home in Mukkula, tell us who will collect them. If that takes time, arrange for someone else to open the door or ask about a later start in Tampere.'],
    ['Mikäli teet loppusiivouksen Lahdessa itse, erottele siivoustarvikkeet ennen lastausta. Sovi, kuka ottaa tavarat vastaan Tampereella, ja kerro hänelle, mihin huoneeseen suurimmat kalusteet tulevat.',
     'If you stay in Lahti to clean the flat, set your cleaning supplies aside. Arrange for someone in Tampere to receive the load and let them know where the largest pieces go.'],
    ['Voiko toinen henkilö vastaanottaa kuorman?', 'Can someone else receive my belongings?'],
    ['Sovi vastaanottajasta kanssamme etukäteen. Varmista, että hän pääsee sekä asuntoon että mahdolliseen varastoon.', 'Agree on the recipient with us beforehand and check that they can open the flat and any storage room.']),
  route('pori', 'Pori', 'Poriin', 'Porista',
    ['Vietkö kalusteita Tampereelta Poriin tai muutatko Porista pienempään asuntoon? Jos vain osa tavaroista lähtee mukaan, voit pyytää tarjouksen suoraan tavaralistan perusteella.',
     'Taking furniture from Tampere to Pori or moving into a smaller flat in Tampere? For a partial move, request a fixed quote using a list of the items that will travel.'],
    ['Jos kuorma jaetaan Porin keskustan ja esimerkiksi Yyterin kesken, ilmoita molemmat purkupaikat. Lajittele laatikot osoitteittain. Merkitse selvästi, jos samasta kalusteryhmästä osa jää ensimmäiseen osoitteeseen.',
     'Splitting a delivery between central Pori and Yyteri? Include both stops. Sort boxes by destination and mark any furniture set that needs to be divided between the two homes.'],
    ['Jos Tampereen asunnossa on jo osa kalusteista, tarkista ennen noutoa niiden mitat ja merkitse Poriin jäävät tavarat. Luettele kuljetettavat osat erikseen, jos mukaan lähtee esimerkiksi vain ruokapöytä ilman tuoleja.',
     'If your Tampere flat is partly furnished, measure what is already there and mark what stays in Pori. Specify exactly which pieces travel, such as a dining table without the chairs.'],
    ['Miten ilmoitan puretun kalusteen koon?', 'How do I describe dismantled furniture?'],
    ['Kerro pisimmän levyn mitat ja osien määrä. Pakkaa helat samaan merkittyyn pussiin, jotta kokoaminen helpottuu.', 'Give the longest panel dimensions and the number of pieces. Keep the fittings together in a labelled bag for reassembly.']),
  route('vaasa', 'Vaasa', 'Vaasaan', 'Vaasasta',
    ['Muutatko Tampereelta Vaasaan työn tai opiskelun takia? Jos saat asunnon käyttöösi vasta myöhemmin, voit pyytää kiinteän tarjouksen myös pelkästä tavaroiden kuljetuksesta varastoon.',
     'Relocating between Tampere and Vaasa for work or studies? If your new home is not ready, you can also ask for a fixed quote for delivery to a storage unit.'],
    ['Jos muutat Palosaarelle kalustettuun asuntoon, tarkista vuokranantajalta, mitä huoneessa on. Listaa mukaan tulevat työvälineet, näyttöjen määrä ja mahdolliset pitkät esineet, joita ei voi purkaa.',
     'For a furnished flat in Palosaari, check the inventory with the landlord. List work equipment, the number of monitors and long items that cannot be taken apart.'],
    ['Jos noudamme tavarat Vaasassa varastosta, ilmoita varaston kerros ja sisäänkäynti. Merkitse Tampereella heti tarvittavat laatikot erikseen ja pyydä, että ne puretaan ensin.',
     'If pickup is from storage in Vaasa, give the floor and entrance. Label boxes you will need immediately in Tampere and ask to have them unloaded first.'],
    ['Sisältyykö myöhempi kuljetus varastosta kotiin?', 'Does the quote include a later move from storage to my home?'],
    ['Tarjous koskee siihen kirjattuja ajoja. Pyydä jälkimmäinen kuljetus erikseen, jos tarvitset sen toisena päivänä.', 'The quote covers the trips listed in it. Ask for the second trip separately if it takes place on a different day.']),
];

type LocalGuide = {
  city: string;
  kind: 'student' | 'budget';
  heading: Pair;
  description: Pair;
  intro: Pair;
  plan: Pair;
  advice: Pair;
  example: Pair;
  q: Pair;
  a: Pair;
};

function localGuide({ city, kind, heading, description, intro, plan, advice, example, q, a }: LocalGuide): Guide {
  const student = kind === 'student';
  const slug = city.toLowerCase();
  const fi = (student ? 'Opiskelijamuutto ' : 'Edullinen muuttopalvelu ') + city;
  const en = (student ? 'Student moving in ' : 'Affordable movers in ') + city;
  return {
    path: (student ? '/opiskelijamuutto-' : '/edullinen-muuttopalvelu-') + slug,
    enPath: (student ? '/en/student-move-' : '/en/affordable-movers-') + slug,
    area: true, areas: [city], navLabel: pair([fi, en]),
    title: pair([fi + ' | MoveX Logistics', en + ' | MoveX Logistics']),
    description: pair(description), h1: pair(heading), intro: pair(intro),
    sections: {
      fi: [
        section(plan[0], advice[0]),
        section('Esimerkki paikallismuuton hinnasta', example[0], 'Esimerkin hinta sisältää alv:n. Laskutus alkaa noutopaikalla ja päättyy, kun tavarat on purettu. Vähimmäisaika on tunti, sen jälkeen laskutus jatkuu puolen tunnin jaksoissa.'),
      ],
      en: [
        section(plan[1], advice[1]),
        section('Example cost for a local move', example[1], 'The example includes VAT. Time runs from arrival at pickup until unloading is complete. The minimum is one hour, then we bill in half-hour steps.'),
      ],
    },
    faq: {
      fi: [question(q[0], a[0]), question('Voinko pyytää kiinteän hinnan?', 'Kyllä. Valitse lomakkeella kiinteä hinta. Kerro, mitä muutat, missä kerroksissa asunnot ovat ja kuka kantaa. Saat tarjouksen ennen varaamista.')],
      en: [question(q[1], a[1]), question('Can I ask for a fixed price?', 'Yes. Choose a fixed quote on the form. List your items, both floors and who will carry. You can review the price before booking.')],
    },
  };
}

export const localMoves = [
  localGuide({
    city: 'Helsinki', kind: 'student',
    heading: ['Opiskelijamuutto Helsingissä', 'Student moving in Helsinki'],
    description: ['Muutto solusta yksiöön Helsingissä? Vertaa omatoimista muuttoa ja kantoapua. Pakettiauto ja kuljettaja 50 €/h, kun kannat itse.', 'Moving from a shared flat to a studio in Helsinki? Compare carrying your own boxes with booking help. Van and driver from €50/h if you carry.'],
    intro: ['Muutatko Kalliosta opiskelija-asuntoon Viikkiin? Tarkista ensin, onko uudessa huoneessa sänky ja työpöytä. Jos mukaan lähtee vain laatikoita, matkalaukku ja pyörä, pakettiauto kuljettajineen voi riittää.', 'Moving from Kallio to student housing in Viikki? Check whether your room comes with a bed and desk. If you only have boxes, a suitcase and a bike, a van with a driver may be enough.'],
    plan: ['Mitä soluasunnosta lähtee mukaan?', 'What belongs to you in a shared flat?'],
    advice: ['Merkitse omat tavarasi myös keittiössä ja varastossa. Tarkista, että saat pyörävaraston auki ennen kuin palautat avaimet. Jos kaveri auttaa vain lähtöpäässä, mainitse, kuka kantaa uudessa osoitteessa.', 'Label your kitchen items as well as anything in shared storage. Collect your bike before handing back the keys. If your friend can only help at pickup, tell us who will unload at the new building.'],
    example: ['Jos kannatte itse ja koko muutto kestää 1,5 tuntia, pakettiauto kuljettajineen maksaa 75 € (1,5 × 50 €).', 'If you load and unload and the whole move takes 1½ hours, the van and driver cost €75 (1½ × €50).'],
    q: ['Voinko tehdä tarjouspyynnön englanniksi?', 'Can I arrange my student move in English?'],
    a: ['Kyllä. Vaihda kieleksi EN ja täytä tiedot englanniksi. Kirjoita osoitteet siinä muodossa kuin ne ovat vuokrasopimuksessa.', 'Yes. Complete the form in English. Use the street names as written on your lease so we can identify the right entrance.'],
  }),
  localGuide({
    city: 'Espoo', kind: 'student',
    heading: ['Opiskelijamuutto Espoossa', 'Student moving in Espoo'],
    description: ['Muutto Otaniemeen tai pois opiskelija-asunnosta Espoossa. Suunnittele nouto, kalusteiden kuljetus ja kantoapu. Katso hintaesimerkki.', 'Moving into or out of a student flat in Otaniemi, Espoo? Plan furniture pickup, carrying help and room access. See an example price.'],
    intro: ['Muutatko Otaniemeen ja haet samalla käytetyn työpöydän Tapiolasta? Kerro molemmat noutopaikat jo tarjouspyynnössä, jotta osaamme varata tilaa myös pöydälle.', 'Moving to Otaniemi and picking up a second-hand desk in Tapiola? Tell us about both stops in the quote request so we can plan space for the desk.'],
    plan: ['Sovi huonekalun nouto ennen muuttopäivää', 'Coordinate a furniture pickup'],
    advice: ['Pyydä myyjältä pöytälevyn mitat ja kysy, irtoavatko jalat. Tarkista, että myyjä on paikalla sovittuna aikana. Kirjoita lisänoudon osoite ja aika isojen tavaroiden kenttään. Varmista myös uuden asuntosi rakennus ja rappu.', 'Ask the seller for the desktop dimensions and whether the legs come off. Confirm when someone can open the door. Put the extra address and time in the large items field, then check the building and staircase for your new room.'],
    example: ['Jos autat itse kantamisessa ja tarvitset yhden muuttomiehen sekä auton kahdeksi tunniksi, esimerkkihinta on 150 € (2 × 75 €). Mukana on myös pysähdyksiin käytetty aika.', 'If you help carry and need one mover with a van for two hours, the example total is €150 (2 × €75). Time spent at stops counts towards the total.'],
    q: ['Entä jos saan huoneen avaimet vasta iltapäivällä?', 'What if I only get my keys in the afternoon?'],
    a: ['Valitse iltapäivä ja lisää avainten tarkka luovutusaika tavaralistan alkuun. Sovitaan nouto niin, että odotusta jää mahdollisimman vähän.', 'Choose afternoon and put the key collection time at the top of your item list. We can agree on a pickup time that minimises waiting.'],
  }),
  localGuide({
    city: 'Vantaa', kind: 'student',
    heading: ['Opiskelijamuutto Vantaalla', 'Student moving in Vantaa'],
    description: ['Pieni opiskelijamuutto Myyrmäessä, Tikkurilassa tai muualla Vantaalla. Katso, milloin tarvitset kantajan ja miten muuton hinta lasketaan.', 'Moving a student room in Myyrmäki, Tikkurila or elsewhere in Vantaa? Check when to book a mover and how hourly pricing works.'],
    intro: ['Oletko muuttamassa vanhempien luota ensimmäiseen omaan kotiin Vantaalla? Kirjoita ensin, mitä otat mukaan ja mitä hankit vasta muuton jälkeen. Esimerkiksi patjan koko ratkaisee enemmän kuin huoneen neliömäärä.', 'Moving into your first place in Vantaa? Separate the things you are taking from the pieces you plan to buy later. The size of your mattress can tell us more about the load than the floor area of your room.'],
    plan: ['Kun saat apua vain toisessa osoitteessa', 'When friends can only help at one end'],
    advice: ['Jos perhe lastaa auton Myyrmäessä ja purat kuorman yksin Tikkurilassa, valitse kantoapu. Kerro, pystytkö kantamaan patjan yhdessä muuttomiehen kanssa. Mittaa hissi ja tarkista matka ulko-ovelta rappuun.', 'If family loads the van in Myyrmäki but you will be alone in Tikkurila, choose carrying help. Say whether you can carry the mattress with one mover. Measure the lift and check the walk from the unloading point to the stairwell.'],
    example: ['Jos yksi muuttomies ja auto ovat käytössä 1,5 tuntia, hinta on 112,50 € (1,5 × 75 €). Pelkän kuljettajan vaihtoehdossa hoidat lastauksen ja purun itse.', 'One mover and a van for 1½ hours would cost €112.50 (1½ × €75). With the driver-only option you handle both loading and unloading.'],
    q: ['Saako polkupyörän samaan kuormaan?', 'Can my bike travel with the rest of the load?'],
    a: ['Ilmoita pyörän lisäksi mahdollinen kori tai lastenistuin. Tarkistamme, mahtuuko pyörä muiden tavaroiden kanssa.', 'Include the bike and any basket or child seat on the list. We will check the available space alongside your other items.'],
  }),
  localGuide({
    city: 'Helsinki', kind: 'budget',
    heading: ['Edullinen muuttopalvelu Helsingissä', 'Affordable moving in Helsinki'],
    description: ['Miten pidät Helsingin muuton hinnan kurissa? Vertaa kantajien määrää, tarkista pysäköinti ja laske esimerkeistä tuntihinnan vaikutus.', 'Compare Helsinki mover costs with worked examples. Check loading access, choose how many movers you need and ask for an hourly or fixed price.'],
    intro: ['Töölöstä Kamppiin muuttavan kannattaa tarkistaa kaksi asiaa ennen auton valintaa. Kuinka lähelle rappua auton saa ja mahtuuko suurin kaluste hissiin? Lyhyelläkin matkalla kantaminen voi viedä eniten aikaa.', 'For a move from Töölö to Kamppi, check how close the van can stop to each entrance and whether your largest item fits the lift. Even on a short trip, carrying can take more time than driving.'],
    plan: ['Milloin toinen kantaja kannattaa?', 'When is a second mover worth it?'],
    advice: ['Jos ystäväsi voivat kantaa molemmissa päissä, pakettiauto ja kuljettaja maksavat 50 €/h. Jos sohva on vietävä portaissa etkä pysty auttamaan, kerro portaikon leveys ja sohvan mitat. Pyydä hinta riittävälle määrälle kantajia.', 'If friends can carry at both ends, a van and driver cost €50/h. If the sofa must go up the stairs and you cannot help, include the stair width and sofa dimensions. Ask for enough people to carry it.'],
    example: ['Yksi muuttomies ja auto kahdeksi tunniksi maksavat 150 €. Samalla summalla saat kaksi muuttomiestä ja auton 1,5 tunniksi. Kesto riippuu kohteesta, joten lisäkantaja ei automaattisesti lyhennä aikaa puolella tunnilla.', 'One mover and a van for two hours cost €150. The same amount pays for two movers and a van for 1½ hours. The extra mover may save time, but the actual difference depends on access and what you are moving.'],
    q: ['Mitä kannattaa tarkistaa sisäpihalta?', 'What should I check about courtyard access?'],
    a: ['Kysy taloyhtiöltä, missä saa lastata. Kerro, onko reitillä matala porttikäytävä ja miten pitkä kantomatka kadulta on.', 'Ask the building manager where loading is allowed. Mention low gateways and estimate the carrying distance from the street.'],
  }),
  localGuide({
    city: 'Espoo', kind: 'budget',
    heading: ['Edullinen muuttopalvelu Espoossa', 'Affordable moving in Espoo'],
    description: ['Vertaa pakettiautoa kuljettajalla ja muuttoa kantoavulla Espoossa. Näet, miten lisänouto ja tavaramäärä vaikuttavat kokonaiskustannuksiin.', 'Compare a van with a driver and a move with carrying help in Espoo. See how extra pickups and the size of your load affect the total.'],
    intro: ['Kun muutat Leppävaarasta Matinkylään ja haet samalla kalusteita, lisänoudon ajankohta voi vaikuttaa hintaan. Ilmoita kaikki pysähdykset ennen kuin valitset tuntihinnan tai kiinteän tarjouksen.', 'Moving from Leppävaara to Matinkylä with a furniture pickup on the way? The timing of that stop can affect the total. List all stops before choosing an hourly rate or fixed quote.'],
    plan: ['Yksi kuorma vai toinen ajokerta?', 'Will you need a second trip?'],
    advice: ['Mittaa sohvan pisin osa, laske muuttolaatikot ja tarkista myös varasto. Jos haet kalusteita esimerkiksi IKEA Espoosta, lisää pakkausten määrä ja pisin mitta. Kysy etukäteen, mahtuuko kaikki kerralla ja onko tilaus noutovalmis.', 'Measure the longest section of the sofa, count your boxes and check storage. For an IKEA Espoo pickup, include the number of packages and the longest dimension. Check that the order is ready and ask whether it will all fit in one load.'],
    example: ['Kun kannatte itse, kahden tunnin kuljetus maksaa 100 € (2 × 50 €). Jos lisänouto pidentää kokonaisajan 2,5 tuntiin, hinta on 125 €. Esimerkki koskee pakettiautoa ja kuljettajaa.', 'With your own helpers, two hours of van and driver time cost €100 (2 × €50). If the extra collection brings the total to 2½ hours, the price becomes €125.'],
    q: ['Miten vertaan tuntihintaa ja kiinteää tarjousta?', 'How do I compare hourly and fixed prices?'],
    a: ['Tarkista, että molemmissa on samat osoitteet, tavarat ja kantoapu. Vertaa koko muuton arvioitua tuntiveloitusta kiinteään summaan.', 'Check that both options cover the same stops, items and carrying help. Compare the estimated charge for the full duration with the fixed total.'],
  }),
  localGuide({
    city: 'Vantaa', kind: 'budget',
    heading: ['Edullinen muuttopalvelu Vantaalla', 'Affordable moving in Vantaa'],
    description: ['Muutto Vantaalla omilla kantajilla tai muuttoavulla. Laske tuntihinta ja huomioi varasto, hissit ja kantomatkat ennen tilausta.', 'Plan a budget move in Vantaa with your own helpers or a moving crew. Compare hourly costs and account for storage, lifts and walking distances.'],
    intro: ['Muutossa Kivistöstä Tikkurilaan hinta riippuu myös siitä, missä tavarat ovat. Jos haemme laatikoita kellarista ja kalusteita asunnosta, arvioi kantomatka kummastakin paikasta autolle.', 'For a move from Kivistö to Tikkurila, the cost also depends on where your items are. If boxes are in the basement and furniture is upstairs, estimate the walk from each space to the van.'],
    plan: ['Miten vältät turhaa odottelua?', 'How can you reduce waiting time?'],
    advice: ['Pakkaa irtotavarat ennen auton saapumista. Pidä varaston avain käsillä ja sovi, kuka avaa uuden asunnon. Jos luovutukseen on tarkka aika, kerro se jo tarjousta pyytäessäsi. Valitse pelkkä kuljettaja vain, jos saat kantajat molempiin osoitteisiin.', 'Pack loose items before the van arrives, keep the storage key handy and agree who will open the new flat. Include any handover deadline in the request. Only choose the driver-only option if you have help at both addresses.'],
    example: ['Kaksi muuttomiestä ja auto maksavat 100 €/h. Kahden tunnin esimerkissä hinta on 200 €, ja 2,5 tunnissa 250 €. Jos hoidatte kaiken kantamisen itse, pakettiauto kuljettajineen maksaa 50 €/h.', 'Two movers and a van cost €100/h. A two-hour move would cost €200 and a 2½-hour move €250. If you handle all carrying, a van and driver cost €50/h.'],
    q: ['Entä jos tarvitsen apua vain pesukoneen kantamiseen?', 'What if I only need help carrying a washing machine?'],
    a: ['Ilmoita koneen mitat, arvioitu paino, portaat ja hissit molemmissa osoitteissa. Pyydä kiinteä tarjous, jos haluat tietää kuljetuksen kokonaishinnan etukäteen.', 'Give the dimensions, approximate weight and stair and lift details for both buildings. Request a fixed quote if you want to agree on the total in advance.'],
  }),
];

// Keep less frequent routes together until they warrant a separate guide.
export const nationwide: Guide = {
  path: '/kaukomuutto-tampere', enPath: '/en/long-distance-moves-tampere',
  area: true, areas: ['Finland'],
  navLabel: pair(['Kaukomuutot Tampereelta ja Tampereelle', 'Long-distance moves to and from Tampere']),
  title: pair(['Kaukomuutto Tampereelta tai Tampereelle | MoveX', 'Long-distance moves to and from Tampere | MoveX']),
  description: pair(['Muutto Tampereelta muualle Suomeen tai takaisin? Suunnittele nouto ja purku, tarkista kuorman koko ja pyydä kiinteä tarjous molempiin suuntiin.', 'Moving to Tampere from another Finnish city or leaving Tampere? Plan the pickup, check load size and get a fixed quote for either direction.']),
  h1: pair(['Kaukomuutot Tampereelta ja Tampereelle', 'Long-distance moves to and from Tampere']),
  intro: pair(['Kirjoita lähtöpaikaksi kaupunki, josta haemme tavarat. Voit pyytää tarjouksen myös reitille, jota ei näy listassa. Hinnoittelemme kaukomuuton kiinteästi ennen varausta.', 'Start with the city where we collect your belongings. You can ask about any route in Finland, even if it is missing from this list. We agree on a fixed price before you book.']),
  sections: {
    fi: [
      section('Hämeenlinna, Riihimäki, Hyvinkää ja Salo', 'Jos noudat avaimet matkan varrelta tai tarvitset lisänoudon, ilmoita pysähdykset ajojärjestyksessä. Esimerkiksi muutossa Hämeenlinnasta Tampereelle voit pyytää erillisen noudon myös toisesta asunnosta.'),
      section('Seinäjoki, Kokkola, Rauma ja muut länsirannikon kohteet', 'Kun muutat Tampereelta Seinäjoelle tai Kokkolasta Tampereelle, kerro, onko kummassakin päässä omia kantajia. Merkitse myös mahdolliset noudot autotallista, kellarista tai erillisestä rakennuksesta.'),
      section('Kouvola, Kotka, Lappeenranta ja Joensuu', 'Jos muutat Itä- tai Kaakkois-Suomesta Tampereelle ennen muun perheen muuttoa, pyydä tarjous vain ensimmäiseen kuormaan tulevista tavaroista. Lähetä erillinen lista, jos haluat hinnan myös myöhemmälle kuljetukselle.'),
      section('Rovaniemi, Kajaani ja muut pitkät reitit', 'Ilmoita erikseen aikaisin mahdollinen lastaus ja viimeinen sopiva toimitusaika. Varmistamme ennen varausta, minä päivänä tavarat voidaan toimittaa. Älä sovi hissin tarkkaa varausaikaa ennen tätä.'),
    ],
    en: [
      section('Hämeenlinna, Riihimäki, Hyvinkää and Salo', 'Collecting keys on the way or adding a pickup? List stops in driving order. For example, on a move from Hämeenlinna to Tampere you can request a collection from a second flat.'),
      section('Seinäjoki, Kokkola, Rauma and western Finland', 'When moving from Tampere to Seinäjoki or from Kokkola to Tampere, tell us who can carry at each end. Include any separate collection from a garage, cellar or another building.'),
      section('Kouvola, Kotka, Lappeenranta and Joensuu', 'Moving from eastern or south-eastern Finland to Tampere ahead of your family? Ask for a price for just the first load. Send a separate inventory if you also want a quote for a later trip.'),
      section('Rovaniemi, Kajaani and longer journeys', 'Give the earliest time we can load and the latest possible delivery time. We will check the delivery day with you before booking. Wait for that confirmation before reserving a lift.'),
    ],
  },
  faq: {
    fi: [
      question('Mitä tietoja tarjouspyyntöön kannattaa lisätä?', 'Esimerkiksi “Joensuusta Tampereelle, 14 laatikkoa, 120 cm sänky, työpöytä ja pyörä. Lähtö 3. kerros ilman hissiä, kohteessa hissi. Tarvitsemme kantajat vain lähtöön.” Lisää myös päivämäärä ja molemmat osoitteet.'),
      question('Mistä tiedän, mahtuuko kaikki autoon?', 'Pakettiauton kuormatila on noin 13 m³. Tavaroiden muoto ja paino vaikuttavat siihen, mitä saamme mukaan. Lähetä suurimpien kalusteiden mitat ja kuvia ennen varauksen vahvistamista.'),
    ],
    en: [
      question('What should I put in the request?', 'For example, “Joensuu to Tampere, 14 boxes, a 120 cm bed, desk and bike. Third floor with no lift at pickup, lift at delivery. We need help loading only.” Add the date and both addresses.'),
      question('How do I know if everything will fit?', 'The van has about 13 m³ of cargo space. Shape and weight matter too. Send dimensions and photos of the largest pieces before confirming the booking.'),
    ],
  },
};

export const movingGuides = [...localMoves, nationwide, ...routesFromTampere];
