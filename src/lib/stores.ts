// Stores customers often name instead of an address. Lists from ikea.com, prisma.fi, puuilo.fi and jula.fi, 31.12.2026.
// One line per store: name|street (Puuilo gives only the district)|postal code|post town|municipality if it has another name
export const STORES = `IKEA Tampere|Leppästensuonkatu 4|33840|Tampere
IKEA Vantaa|Porttisuontie 18|01200|Vantaa
IKEA Espoo|Espoontie 21|02740|Espoo
IKEA Raisio|Itäniityntie 15|21280|Raisio
IKEA Kuopio|Ratarinteenkatu 2|70800|Kuopio
Jula Pirkkala|Palmrothintie 3|33950|Pirkkala
Jula Ylöjärvi|Elotie 1|33470|Ylöjärvi
Jula Konala|Ristipellontie 10|00390|Helsinki
Jula Lanterna|Varikkotie 2B|00880|Helsinki
Jula Tammisto|Harkkokuja 2|01510|Vantaa
Jula Hyvinkää|Mäkikuumolantie 3|05800|Hyvinkää
Jula Hämeenlinna|Tölkkimäentie 2a2|13130|Hämeenlinna
Jula Joensuu|Raatekankaantie 4|80100|Joensuu
Jula Seppälä|Vasarakatu 22-24|40320|Jyväskylä
Jula Kaarina|Laasmäenkatu 6|20780|Kaarina
Jula Kerava|Alikeravantie 34|04250|Kerava
Jula Kuopio|Teollisuuskatu 9|70620|Kuopio
Jula Lappeenranta|Myllymäenkatu 34|53550|Lappeenranta
Jula Lohja|Sairaalatie 2|08200|Lohja
Jula Oulu|Kaakkurinkulma 4|90410|Oulu
Jula Pori|Itäkeskuksenkaari 8|28130|Pori
Jula Porvoo|Ratsumestarinkatu 6|06100|Porvoo
Jula Raisio|Itäniityntie 16 C|21280|Raisio
Jula Rovaniemi|Suosiolantie 8|96320|Rovaniemi
Jula Seinäjoki|Pohjan akka 8A|60120|Seinäjoki
Jula Vaasa|Sepänkyläntie 4|65100|Vaasa
Prisma Kaleva|Sammonkatu 75|33540|Tampere
Prisma Koivistonkylä|Lempääläntie 21|33820|Tampere
Prisma Lielahti|Turvesuonkatu 2|33400|Tampere
Prisma Linnainmaa|Liikekatu 3|33580|Tampere
Prisma Hämeenkatu|Hämeenkatu 21|33200|Tampere
Prisma Pirkkala|Kenkätie 4|33950|Pirkkala
Prisma Nokia|Yrittäjäkatu 10|37100|Nokia
Prisma Ylöjärvi|Lähdevainiontie 1|33480|Ylöjärvi
Prisma Kangasala|Mäkirinteentie 10|36220|Kangasala
Prisma Ideapark|Ideaparkinkatu 4|37570|Lempäälä
Prisma Valkeakoski|Valtakatu 11|37600|Valkeakoski
Prisma Sastamala|Vammalantie 7|38200|Sastamala
Prisma Herttoniemi|Linnanrakentajantie 2|00880|Helsinki
Prisma Itäkeskus|Vanhanlinnantie 1|00900|Helsinki
Prisma Kannelmäki (Kaari)|Kantelettarentie 1|00420|Helsinki
Prisma Malmi|Malmin Kauppatie 18|00700|Helsinki
Prisma Tripla|Firdonkatu 2b|00520|Helsinki
Prisma Viikki|Viikintori 3|00790|Helsinki
Prisma Iso Omena|Piispansilta 11|02230|Espoo
Prisma Lippulaiva|Espoonlahdenkatu 8|02320|Espoo
Prisma Olari|Komeetankatu 2|02210|Espoo
Prisma Sello|Leppävaarankatu 5|02600|Espoo
Prisma Jumbo|Vantaanportinkatu 3|01510|Vantaa
Prisma Myyrmanni|Iskoskuja 3|01600|Vantaa
Prisma Tikkurila|Unikkotie 13|01300|Vantaa
Prisma Forssa|Tapulikuja 6|30100|Forssa
Prisma Halikko|Prismantie 2|24800|Halikko|Salo
Prisma Heinola|Tähtiniementie 7|18100|Heinola
Prisma Hollola|Kansankatu 8|15870|Hollola
Prisma Holma|Johanneksenkatu 4|15240|Lahti
Prisma Laune|Ajokatu 83|15610|Lahti
Prisma Syke|Kauppakatu 18|15140|Lahti
Prisma Hyvinkää|Torikatu 9|05800|Hyvinkää
Prisma Hämeenlinna|Wartiamäentie 2|13130|Hämeenlinna
Prisma Iisalmi|Parkatintie 2|74120|Iisalmi
Prisma Imatra|Karhumäenkatu 1|55120|Imatra
Prisma Itäharju|Kalevantie 41|20520|Turku
Prisma Länsikeskus|Viilarinkatu 3|20320|Turku
Prisma Tampereentie|Vanha Tampereentie 108|20300|Turku
Prisma Wiklund|Eerikinkatu 11|20100|Turku
Prisma Joensuu|Voimatie 2|80100|Joensuu
Prisma Järvenpää|Rantakatu 5|04400|Järvenpää
Prisma Kajaani|Veturitie 1|87100|Kajaani
Prisma Keljo|Kylmälahdentie 8|40500|Jyväskylä
Prisma Palokka|Palokanorsi 1|40270|Palokka|Jyväskylä
Prisma Seppälä|Ahjokatu 7|40320|Jyväskylä
Prisma Kemi|Karjalahdenkatu 7|94600|Kemi
Prisma Kerava|Kauppakaari 2|04200|Kerava
Prisma Kirkkonummi|Munkinmäentie 29|02400|Kirkkonummi
Prisma Kokkola|Prismantie 1|67700|Kokkola
Prisma Rauta Kokkola|Heinolankaari 4|67600|Kokkola
Prisma Kotka|Hakamäentie 1|48400|Kotka
Prisma Kouvola|Tommolankatu 9|45130|Kouvola
Prisma Kuopio|Savilahdentie 10|70700|Kuopio
Prisma Rauta Kuopio|Vitostie 1771|70800|Kuopio
Prisma Kuusamo|Huoparintie 1|93600|Kuusamo
Prisma Rauta Kuusamo|Huoparintie 10|93600|Kuusamo
Prisma Lappee|Kaakkoiskaari 22|53500|Lappeenranta
Prisma Lappeenranta|Puhakankatu 9-11|53600|Lappeenranta
Prisma Kotiranta|Jukolantie 1|65300|Vaasa
Prisma Liisanlehto|Elementtitehtaantie 1|65380|Vaasa
Prisma Limingantulli|Nuottasaarentie 1|90400|Oulu
Prisma Linnanmaa|Kauppalinnankuja 1-3|90570|Oulu
Prisma Raksila|Tehtaankatu 3|90130|Oulu
Prisma Zeppelin|Zeppeliinintie|90450|Kempele
Prisma Lohja|Laurinkatu 37-41|08100|Lohja
Prisma Loimaa|Aleksis Kiven katu 7|32200|Loimaa
Prisma Mikkeli|Graanintie 1|50190|Mikkeli
Prisma Mylly|Myllynkatu 1|21280|Raisio
Prisma Naantali|Rautakatu 3|21110|Naantali
Prisma Nummela|Naaranpajuntie 3|03100|Nummela|Vihti
Prisma Orimattila|Erkontie 16|16300|Orimattila
Prisma Pieksämäki|Kangaskatu 6|76100|Pieksämäki
Prisma Pietarsaari|Koulukatu 4|68600|Pietarsaari
Prisma Piispanristi|Kairiskulmantie 3|20760|Piispanristi|Kaarina
Prisma Länsi-Pori|Eteläväylä 2|28610|Pori
Prisma Mikkola|Itäkeskuksenkaari 6|28130|Pori
Prisma puutarha ja lemmikki|Tikkulantie 4|28100|Pori
Prisma Raahe|Mettalanväylä 1|92150|Raahe
Prisma Rauma|Porintie 4|26100|Rauma
Prisma Riihimäki|Voimalankatu 2|11100|Riihimäki
Prisma Rovaniemi|Teollisuustie 2|96320|Rovaniemi
Prisma Savonlinna|Nojanmaantie 15|57210|Savonlinna
Prisma Seinäjoki|Hyllykalliontie 2|60510|Hyllykallio|Seinäjoki
Prisma Tornio|Oikokatu 1|95420|Tornio
Prisma Tuusula|Autoasemankatu 4|04300|Tuusula
Prisma Varkaus|Sorvikatu 3|78200|Varkaus
Prisma Ylivieska|Savarinkatu 9|84100|Ylivieska
Puuilo Lahdesjärvi||33840|Tampere
Puuilo Lielahti||33400|Tampere
Puuilo Turtola||33710|Tampere
Puuilo Lempäälä|Realparkinkatu 3|37570|Lempäälä
Puuilo Nokia||37120|Nokia
Puuilo Ylöjärvi||33470|Ylöjärvi
Puuilo Kangasala||36220|Kangasala
Puuilo Sastamala||38200|Sastamala
Puuilo Itäkeskus||00930|Helsinki
Puuilo Konala||00390|Helsinki
Puuilo Espoonlahti||02320|Espoo
Puuilo Laajalahti||02630|Espoo
Puuilo Porttipuisto||01200|Vantaa
Puuilo Tammisto|Hagelstamintie 33|01510|Vantaa
Puuilo Varisto||01720|Vantaa
Puuilo Forssa||30420|Forssa
Puuilo Heinola||18200|Heinola
Puuilo Hollola||15860|Hollola
Puuilo Hyvinkää||05460|Hyvinkää
Puuilo Hämeenlinna||13130|Hämeenlinna
Puuilo Iisalmi||74100|Iisalmi
Puuilo Imatra||55120|Imatra
Puuilo Joensuu||80100|Joensuu
Puuilo Vaajakoski||40800|Jyväskylä
Puuilo Keljo||40500|Jyväskylä
Puuilo Seppälä||40320|Jyväskylä
Puuilo Järvenpää||04410|Järvenpää
Puuilo Kaarina||20760|Kaarina
Puuilo Kajaani||87400|Kajaani
Puuilo Kerava||04260|Kerava
Puuilo Kirkkonummi||02400|Kirkkonummi
Puuilo Kokkola||67600|Kokkola
Puuilo Kotka||48600|Kotka
Puuilo Kouvola||45720|Kouvola
Puuilo Kuopio||70700|Kuopio
Puuilo Kurikka||61300|Kurikka
Puuilo Holma||15210|Lahti
Puuilo Renkomäki||15700|Lahti
Puuilo Lappeenranta||53550|Lappeenranta
Puuilo Lieto||21420|Lieto
Puuilo Lohja||08700|Lohja
Puuilo Mikkeli||50600|Mikkeli
Puuilo Mäntsälä||04600|Mäntsälä
Puuilo Nummela||03100|Nummela|Vihti
Puuilo Karjasilta||90140|Oulu
Puuilo Rusko||90620|Oulu
Puuilo Vasaraperä||90410|Oulu
Puuilo Pori||28100|Pori
Puuilo Porvoo||06100|Porvoo
Puuilo Raahe||92140|Raahe
Puuilo Karjaa||10320|Raasepori
Puuilo Raisio||21280|Raisio
Puuilo Rauma||26100|Rauma
Puuilo Riihimäki||11710|Riihimäki
Puuilo Rovaniemi||96320|Rovaniemi
Puuilo Salo||24800|Halikko|Salo
Puuilo Savonlinna||57210|Savonlinna
Puuilo Seinäjoki||60100|Seinäjoki
Puuilo Tornio||95420|Tornio
Puuilo Turku||20320|Turku
Puuilo Tuusula||04300|Tuusula
Puuilo Vaasa||65100|Vaasa
Puuilo Varkaus||78500|Varkaus
Puuilo Äänekoski||44100|Äänekoski`;
// Other stores: no address list, but the name with a town or district is enough. No house number is asked for.
export const CHAINS = ['Lidl', 'JYSK', 'Bauhaus', 'K-Rauta', 'K-Citymarket', 'Citymarket', 'Biltema', 'Motonet', 'Tokmanni', 'Gigantti', 'Power', 'Sotka', 'Asko', 'Masku', 'Isku', 'Vepsäläinen', 'Stark', 'Rusta', 'Verkkokauppa.com', 'Hong Kong', 'Halpa-Halli', 'Minimani', 'Clas Ohlson', 'Stockmann', 'XXL', 'Kierrätyskeskus', 'Kontti', 'Fida'];
