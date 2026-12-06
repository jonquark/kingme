// KingMe monarch dataset.
// Dates: born/died as {year, ...}; died includes month/day where known.
// reign is the overall span (start year - end year).
// Living monarchs have died: null, reign.end: null and living: true.
// facts: curated, verifiable facts per monarch (fewer than 5-10 where that is all there is).
const MONARCHS = [
  {
    id: "alfred",
    name: "Alfred the Great",
    house: "Wessex",
    born: { year: 849, circa: true },
    died: { year: 899, month: 10, day: 26 },
    reign: { start: 871, end: 899 },
    facts: [
      "The only English monarch given the epithet 'the Great'.",
      "Defeated the Vikings at the Battle of Edington in 878.",
      "Translated Boethius and other works into Old English, promoting literacy.",
      "Built a navy and fortified towns (burhs) across Wessex.",
      "The Treaty of Wedmore with Guthrum divided England into the Danelaw and English areas."
    ]
  },
  {
    id: "edward-elder",
    name: "Edward the Elder",
    house: "Wessex",
    born: { year: 874, circa: true },
    died: { year: 924, month: 7, day: 17 },
    reign: { start: 899, end: 924 },
    facts: [
      "Son of Alfred the Great.",
      "Reconquered the Danelaw from the Danes together with his sister Aethelflaed, Lady of the Mercians.",
      "Died at Farnham while campaigning against the Mercians."
    ]
  },
  {
    id: "aethelstan",
    name: "Aethelstan",
    house: "Wessex",
    born: { year: 894, circa: true },
    died: { year: 939, month: 10, day: 27 },
    reign: { start: 924, end: 939 },
    facts: [
      "First king of all England.",
      "Defeated a Viking-Scottish alliance at the Battle of Brunanburh in 937.",
      "His court attracted scholars from across Europe."
    ]
  },
  {
    id: "edmund-i",
    name: "Edmund I",
    house: "Wessex",
    born: { year: 921, circa: true },
    died: { year: 946, month: 11, day: 26 },
    reign: { start: 939, end: 946 },
    facts: [
      "Called 'the Magnificent'.",
      "Recaptured the Midlands from the Danes.",
      "Murdered by an outlaw named Leofa at a banquet in 946."
    ]
  },
  {
    id: "eadred",
    name: "Eadred",
    house: "Wessex",
    born: { year: 923, circa: true },
    died: { year: 955, month: 11, day: 23 },
    reign: { start: 946, end: 955 },
    facts: [
      "Drove Eric Bloodaxe, the last Viking king of Northumbria, out of England in 954.",
      "Brother of Edmund I; died aged about 32."
    ]
  },
  {
    id: "eadwig",
    name: "Eadwig",
    house: "Wessex",
    born: { year: 940, circa: true },
    died: { year: 959, month: 10, day: 1 },
    reign: { start: 955, end: 959 },
    facts: [
      "His short reign ended amid a quarrel with Archbishop Dunstan at his coronation feast.",
      "Died aged about 19."
    ]
  },
  {
    id: "edgar",
    name: "Edgar",
    house: "Wessex",
    born: { year: 943, circa: true },
    died: { year: 975, month: 7, day: 8 },
    reign: { start: 959, end: 975 },
    facts: [
      "Called 'the Peaceful'.",
      "His coronation at Bath in 973 set the pattern for later English coronations.",
      "Issued a law code reforming the church and monastic life."
    ]
  },
  {
    id: "edward-martyr",
    name: "Edward the Martyr",
    house: "Wessex",
    born: { year: 962, circa: true },
    died: { year: 978, month: 3, day: 18 },
    reign: { start: 975, end: 978 },
    facts: [
      "Murdered at Corfe Castle, probably by supporters of his half-brother Aethelred.",
      "Venerated as a saint; his shrine was at Westminster Abbey."
    ]
  },
  {
    id: "aethelred",
    name: "Aethelred the Unready",
    house: "Wessex",
    born: { year: 968, circa: true },
    died: { year: 1016, month: 4, day: 23 },
    reign: { start: 978, end: 1016 },
    note: "Deposed 1013-1014, restored 1014-1016.",
    facts: [
      "'Unready' mistranslates Old English 'Unraed' (ill-advised).",
      "Paid the Danegeld to buy off Viking raids.",
      "Ordered the St Brice's Day massacre of Danes in England in 1002.",
      "Fled to Normandy when Sweyn Forkbeard invaded in 1013."
    ]
  },
  {
    id: "edmund-ironside",
    name: "Edmund Ironside",
    house: "Wessex",
    born: { year: 990, circa: true },
    died: { year: 1016, month: 11, day: 30 },
    reign: { start: 1016, end: 1016 },
    facts: [
      "Reigned only a few months in 1016.",
      "Defeated Cnut at the Battle of Assandun, then agreed to divide the kingdom with him.",
      "Died weeks later; Cnut became sole king."
    ]
  },
  {
    id: "cnut",
    name: "Cnut",
    house: "Denmark",
    born: { year: 995, circa: true },
    died: { year: 1035, month: 11, day: 12 },
    reign: { start: 1016, end: 1035 },
    facts: [
      "King of England, Denmark and Norway.",
      "Legend says he sat by the sea and commanded the tide to turn back.",
      "Divided England into earldoms and ruled through English nobles as well as Danes."
    ]
  },
  {
    id: "harold-harefoot",
    name: "Harold Harefoot",
    house: "Denmark",
    born: { year: 1016, circa: true },
    died: { year: 1040, month: 3, day: 17 },
    reign: { start: 1035, end: 1040 },
    facts: [
      "Seized the throne while his brother Harthacnut was in Norway.",
      "Traditionally the first Danish king of England born in England."
    ]
  },
  {
    id: "harthacnut",
    name: "Harthacnut",
    house: "Denmark",
    born: { year: 1018 },
    died: { year: 1042, month: 6, day: 8 },
    reign: { start: 1040, end: 1042 },
    facts: [
      "Died suddenly while drinking a wedding toast in Lambeth, aged about 24.",
      "The last Danish king of England."
    ]
  },
  {
    id: "edward-confessor",
    name: "Edward the Confessor",
    house: "Wessex",
    born: { year: 1003, circa: true },
    died: { year: 1066, month: 1, day: 5 },
    reign: { start: 1042, end: 1066 },
    facts: [
      "Spent much of his youth in exile in Normandy.",
      "Built Westminster Abbey, consecrated in 1065.",
      "Died childless and was venerated as a saint."
    ]
  },
  {
    id: "harold-ii",
    name: "Harold II",
    house: "Wessex",
    born: { year: 1022, circa: true },
    died: { year: 1066, month: 10, day: 14 },
    reign: { start: 1066, end: 1066 },
    facts: [
      "Last Anglo-Saxon king of England.",
      "Defeated and killed at Hastings on 14 October 1066; legend says by an arrow in the eye.",
      "Had defeated Harald Hardrada at Stamford Bridge only three weeks earlier."
    ]
  },
  {
    id: "william-i",
    name: "William I",
    house: "Normandy",
    born: { year: 1028, circa: true },
    died: { year: 1087, month: 9, day: 9 },
    reign: { start: 1066, end: 1087 },
    facts: [
      "William the Conqueror; defeated Harold II at Hastings in 1066.",
      "Commissioned the Domesday Book survey of England in 1086.",
      "Began building the Tower of London.",
      "Died after being thrown against his saddle at Mantes; buried at Caen."
    ]
  },
  {
    id: "william-ii",
    name: "William II",
    house: "Normandy",
    born: { year: 1056, circa: true },
    died: { year: 1100, month: 8, day: 2 },
    reign: { start: 1087, end: 1100 },
    facts: [
      "Called 'Rufus' (the Red).",
      "Killed by an arrow while hunting in the New Forest in 1100.",
      "Quarrelled with Archbishop Anselm over church appointments."
    ]
  },
  {
    id: "henry-i",
    name: "Henry I",
    house: "Normandy",
    born: { year: 1068, circa: true },
    died: { year: 1135, month: 12, day: 1 },
    reign: { start: 1100, end: 1135 },
    facts: [
      "Called the 'Lion of Justice'; issued the Charter of Liberties in 1100.",
      "Conquered Normandy from his brother Robert in 1106.",
      "Tradition says he died after eating too many lampreys."
    ]
  },
  {
    id: "stephen",
    name: "Stephen",
    house: "Blois",
    born: { year: 1096, circa: true },
    died: { year: 1154, month: 10, day: 25 },
    reign: { start: 1135, end: 1154 },
    facts: [
      "Grandson of William the Conqueror.",
      "His reign was dominated by civil war with Empress Matilda, called 'the Anarchy'.",
      "The Treaty of Westminster ended the war; Matilda's son Henry succeeded him."
    ]
  },
  {
    id: "henry-ii",
    name: "Henry II",
    house: "Plantagenet",
    born: { year: 1133, month: 3, day: 5 },
    died: { year: 1189, month: 7, day: 6 },
    reign: { start: 1154, end: 1189 },
    facts: [
      "First Plantagenet king of England.",
      "His quarrel with Thomas Becket ended in Becket's murder in Canterbury Cathedral in 1170.",
      "Legendary last words: 'Will no one rid me of this turbulent priest?'",
      "Legal reforms included the development of trial by jury.",
      "Three of his sons rebelled against him."
    ]
  },
  {
    id: "richard-i",
    name: "Richard I",
    house: "Plantagenet",
    born: { year: 1157, month: 9, day: 8 },
    died: { year: 1199, month: 4, day: 6 },
    reign: { start: 1189, end: 1199 },
    facts: [
      "Called 'the Lionheart'.",
      "Spent only about six months of his ten-year reign in England, mostly on Crusade.",
      "Led the Third Crusade and captured Acre in 1191.",
      "Fought Saladin and agreed a truce allowing Christian pilgrims into Jerusalem.",
      "Captured in Germany in 1192 and ransomed for a huge sum; killed by a crossbow bolt at Chalus in 1199."
    ]
  },
  {
    id: "john",
    name: "John",
    house: "Plantagenet",
    born: { year: 1166, month: 12, day: 24 },
    died: { year: 1216, month: 10, day: 19 },
    reign: { start: 1199, end: 1216 },
    facts: [
      "Called 'Lackland' as the youngest son.",
      "Lost Normandy to the French king Philip II in 1204.",
      "Sealed Magna Carta at Runnymede in 1215 after a baronial rebellion.",
      "Excommunicated by Pope Innocent III.",
      "Died in 1216 after losing the royal treasure in the Wash."
    ]
  },
  {
    id: "henry-iii",
    name: "Henry III",
    house: "Plantagenet",
    born: { year: 1207, month: 10, day: 1 },
    died: { year: 1272, month: 11, day: 16 },
    reign: { start: 1216, end: 1272 },
    facts: [
      "Came to the throne aged nine; his reign of 56 years was the longest of any medieval English king.",
      "Rebuilt Westminster Abbey in the Gothic style.",
      "The Provisions of Oxford (1258) limited royal power.",
      "Defeated at the Battle of Lewes by Simon de Montfort in 1264."
    ]
  },
  {
    id: "edward-i",
    name: "Edward I",
    house: "Plantagenet",
    born: { year: 1239, month: 6, day: 13 },
    died: { year: 1307, month: 7, day: 7 },
    reign: { start: 1272, end: 1307 },
    facts: [
      "Called 'Longshanks' for his height; also 'Hammer of the Scots'.",
      "Conquered Wales and invested his eldest son as Prince of Wales, born at Caernarfon Castle.",
      "Expelled the Jews from England in 1290.",
      "Summoned the 'Model Parliament' in 1295.",
      "Died at Burgh by Sands while campaigning in Scotland."
    ]
  },
  {
    id: "edward-ii",
    name: "Edward II",
    house: "Plantagenet",
    born: { year: 1284, month: 4, day: 25 },
    died: { year: 1327, month: 9, day: 21 },
    reign: { start: 1307, end: 1327 },
    facts: [
      "Defeated by Robert the Bruce at the Battle of Bannockburn in 1314.",
      "The first English monarch forced to abdicate, in 1327.",
      "Overthrown by his wife Isabella and Roger Mortimer; murdered at Berkeley Castle, traditionally on orders of the new regime."
    ]
  },
  {
    id: "edward-iii",
    name: "Edward III",
    house: "Plantagenet",
    born: { year: 1312, month: 10, day: 13 },
    died: { year: 1377, month: 6, day: 21 },
    reign: { start: 1327, end: 1377 },
    facts: [
      "Claimed the French crown in 1337, starting the Hundred Years' War.",
      "Won the Battle of Crécy in 1346 with longbowmen; captured Calais in 1347.",
      "Founded the Order of the Garter in 1348.",
      "The Black Death reached England in 1348 during his reign.",
      "The Statute of Labourers (1351) fixed wages after the plague."
    ]
  },
  {
    id: "richard-ii",
    name: "Richard II",
    house: "Plantagenet",
    born: { year: 1367, month: 1, day: 6 },
    died: { year: 1400, circa: true },
    reign: { start: 1377, end: 1399 },
    facts: [
      "Became king aged ten.",
      "Faced the Peasants' Revolt of 1381; the rebel leader Wat Tyler was killed at Smithfield.",
      "Deposed by his cousin Henry Bolingbroke in 1399 while campaigning in Ireland.",
      "Died in Pontefract Castle, probably murdered."
    ]
  },
  {
    id: "henry-iv",
    name: "Henry IV",
    house: "Lancaster",
    born: { year: 1367, circa: true },
    died: { year: 1413, month: 3, day: 20 },
    reign: { start: 1399, end: 1413 },
    facts: [
      "First Lancastrian king; son of John of Gaunt, Duke of Lancaster.",
      "Seized the throne from Richard II, whom he had imprisoned.",
      "Faced the Welsh rebellion of Owain Glyndwr and the Percy revolt; Harry Hotspur was killed at Shrewsbury in 1403."
    ]
  },
  {
    id: "henry-v",
    name: "Henry V",
    house: "Lancaster",
    born: { year: 1387, month: 9, day: 16 },
    died: { year: 1422, month: 8, day: 31 },
    reign: { start: 1413, end: 1422 },
    facts: [
      "Won a crushing victory over the French at Agincourt in 1415.",
      "The Treaty of Troyes (1420) made him heir to the French throne and married him to Catherine of Valois.",
      "Died of dysentery at Vincennes in 1422, aged 35, before he could take the French crown."
    ]
  },
  {
    id: "henry-vi",
    name: "Henry VI",
    house: "Lancaster",
    born: { year: 1421, month: 12, day: 6 },
    died: { year: 1471, month: 5, day: 21 },
    reign: { start: 1422, end: 1461 },
    note: "Deposed 1461-1470, restored 1470-1471.",
    facts: [
      "Became king aged nine months, the youngest English monarch at accession.",
      "Crowned King of France in Paris in 1431.",
      "England lost all its French lands except Calais by 1453, ending the Hundred Years' War.",
      "The Wars of the Roses began in his reign; he was murdered in the Tower of London in 1471, traditionally on Edward IV's orders."
    ]
  },
  {
    id: "edward-iv",
    name: "Edward IV",
    house: "York",
    born: { year: 1442, month: 11, day: 2 },
    died: { year: 1483, month: 4, day: 9 },
    reign: { start: 1461, end: 1483 },
    note: "Deposed 1470-1471.",
    facts: [
      "First Yorkist king; exceptionally tall, over 6 feet 4 inches.",
      "Secretly married Elizabeth Woodville in 1464.",
      "Briefly overthrown by Warwick 'the Kingmaker' in 1470; restored at Barnet and Tewkesbury in 1471.",
      "Died suddenly at Westminster in 1483; his two sons disappeared in the Tower of London."
    ]
  },
  {
    id: "edward-v",
    name: "Edward V",
    house: "York",
    born: { year: 1470, month: 11, day: 2 },
    died: { year: 1483, circa: true },
    reign: { start: 1483, end: 1483 },
    facts: [
      "Reigned for only about 86 days.",
      "Declared illegitimate along with his brother by the Act Titulus Regius.",
      "One of the 'Princes in the Tower', last seen in the Tower of London in 1483."
    ]
  },
  {
    id: "richard-iii",
    name: "Richard III",
    house: "York",
    born: { year: 1452, month: 10, day: 2 },
    died: { year: 1485, month: 8, day: 22 },
    reign: { start: 1483, end: 1485 },
    facts: [
      "Last Yorkist and last Plantagenet king of England.",
      "Killed at the Battle of Bosworth Field in 1485, the last English king to die in battle.",
      "His skeleton was found under a Leicester car park in 2012 and reburied in Leicester Cathedral in 2015."
    ]
  },
  {
    id: "henry-vii",
    name: "Henry VII",
    house: "Tudor",
    born: { year: 1457, month: 1, day: 28 },
    died: { year: 1509, month: 4, day: 21 },
    reign: { start: 1485, end: 1509 },
    facts: [
      "First Tudor king; won the crown at Bosworth Field in 1485.",
      "Married Elizabeth of York, uniting the warring houses in the Tudor rose emblem.",
      "Avoided foreign wars and rebuilt the royal treasury.",
      "Father of Henry VIII."
    ]
  },
  {
    id: "henry-viii",
    name: "Henry VIII",
    house: "Tudor",
    born: { year: 1491, month: 6, day: 28 },
    died: { year: 1547, month: 1, day: 28 },
    reign: { start: 1509, end: 1547 },
    facts: [
      "Had six wives: divorced, beheaded, died, divorced, beheaded, survived.",
      "Broke with Rome in 1534 (Act of Supremacy), making himself head of the Church of England.",
      "Dissolved the monasteries and sold their lands (1536-1541).",
      "His three legitimate children all became monarchs: Edward VI, Mary I and Elizabeth I."
    ]
  },
  {
    id: "edward-vi",
    name: "Edward VI",
    house: "Tudor",
    born: { year: 1537, month: 10, day: 12 },
    died: { year: 1553, month: 7, day: 6 },
    reign: { start: 1547, end: 1553 },
    facts: [
      "Became king aged nine and was guided by regents, first the Duke of Somerset, then Northumberland.",
      "Protestant reforms under his reign included the Book of Common Prayer (1549, revised 1552).",
      "Died aged 15, probably of tuberculosis or complications of measles."
    ]
  },
  {
    id: "mary-i",
    name: "Mary I",
    house: "Tudor",
    born: { year: 1516, month: 2, day: 18 },
    died: { year: 1558, month: 11, day: 17 },
    reign: { start: 1553, end: 1558 },
    facts: [
      "The first queen regnant of England.",
      "Married Philip of Spain in 1554.",
      "Burned around 280 Protestants at the stake, earning the nickname 'Bloody Mary'.",
      "Lost Calais in 1558, England's last possession in France."
    ]
  },
  {
    id: "elizabeth-i",
    name: "Elizabeth I",
    house: "Tudor",
    born: { year: 1533, month: 9, day: 7 },
    died: { year: 1603, month: 3, day: 24 },
    reign: { start: 1558, end: 1603 },
    facts: [
      "Called the 'Virgin Queen'; never married.",
      "Defeated the Spanish Armada in 1588.",
      "Had Mary, Queen of Scots executed in 1587.",
      "Her reign saw the Golden Age of Shakespeare and Drake's circumnavigation of the globe (1577-1580)."
    ]
  },
  {
    id: "james-i",
    name: "James I",
    house: "Stuart",
    born: { year: 1566, month: 6, day: 19 },
    died: { year: 1625, month: 3, day: 27 },
    reign: { start: 1603, end: 1625 },
    facts: [
      "First Stuart king; already James VI of Scotland, he united the crowns in 1603.",
      "Commissioned the King James Bible, published in 1611.",
      "Survived the Gunpowder Plot of 1605, led by Guy Fawkes."
    ]
  },
  {
    id: "charles-i",
    name: "Charles I",
    house: "Stuart",
    born: { year: 1600, month: 11, day: 19 },
    died: { year: 1649, month: 1, day: 30 },
    reign: { start: 1625, end: 1649 },
    facts: [
      "Believed in the divine right of kings and ruled eleven years without Parliament.",
      "His conflict with Parliament led to the English Civil War in 1642.",
      "Defeated, tried for treason and executed in 1649 — the first English king to be executed."
    ]
  },
  {
    id: "charles-ii",
    name: "Charles II",
    house: "Stuart",
    born: { year: 1630, month: 5, day: 29 },
    died: { year: 1685, month: 2, day: 6 },
    reign: { start: 1660, end: 1685 },
    note: "Monarchy restored 1660 after the Interregnum (1649-1660).",
    facts: [
      "The 'Merry Monarch'; the monarchy was restored in 1660.",
      "The Great Plague of 1665 and the Great Fire of London (1666) happened in his reign.",
      "Chartered the Royal Society in 1662.",
      "Signed the secret Treaty of Dover with France in 1670."
    ]
  },
  {
    id: "james-ii",
    name: "James II",
    house: "Stuart",
    born: { year: 1633, month: 10, day: 14 },
    died: { year: 1701, month: 9, day: 16 },
    reign: { start: 1685, end: 1688 },
    facts: [
      "A Catholic king whose son's birth in 1688 sparked the Glorious Revolution.",
      "Deposed in 1688 and fled to France.",
      "Defeated by William III at the Battle of the Boyne in Ireland in 1690."
    ]
  },
  {
    id: "william-iii",
    name: "William III",
    house: "Stuart",
    born: { year: 1650, month: 11, day: 4 },
    died: { year: 1702, month: 3, day: 8 },
    reign: { start: 1689, end: 1702 },
    facts: [
      "Invaded England in 1688 at the invitation of Protestant nobles; ruled jointly with his wife Mary II.",
      "Accepted the Bill of Rights 1689, which limited royal power.",
      "Founded the Bank of England in 1694 to fund war against France.",
      "Died in 1702 after falling from his horse; Mary had died in 1694 and he then ruled alone."
    ]
  },
  {
    id: "mary-ii",
    name: "Mary II",
    house: "Stuart",
    born: { year: 1662, month: 4, day: 30 },
    died: { year: 1694, month: 12, day: 28 },
    reign: { start: 1689, end: 1694 },
    facts: [
      "Protestant daughter of James II; ruled jointly with her husband William III.",
      "Died of smallpox in 1694 at Kensington Palace."
    ]
  },
  {
    id: "anne",
    name: "Anne",
    house: "Stuart",
    born: { year: 1665, month: 2, day: 6 },
    died: { year: 1714, month: 8, day: 1 },
    reign: { start: 1702, end: 1714 },
    facts: [
      "The last Stuart monarch.",
      "The Acts of Union 1707 united England and Scotland into the Kingdom of Great Britain.",
      "During the War of the Spanish Succession, the Duke of Marlborough won a major victory at Blenheim in 1704.",
      "She had 17 pregnancies but no child survived her."
    ]
  },
  {
    id: "george-i",
    name: "George I",
    house: "Hanover",
    born: { year: 1660, month: 5, day: 28 },
    died: { year: 1727, month: 6, day: 11 },
    reign: { start: 1714, end: 1727 },
    facts: [
      "First Hanoverian king; a German who spoke little English.",
      "Robert Walpole, usually regarded as the first Prime Minister, dominated his reign.",
      "The South Sea Bubble financial crash happened in 1720."
    ]
  },
  {
    id: "george-ii",
    name: "George II",
    house: "Hanover",
    born: { year: 1683, month: 10, day: 30 },
    died: { year: 1760, month: 10, day: 25 },
    reign: { start: 1727, end: 1760 },
    facts: [
      "The last British monarch to lead troops in battle, at Dettingen in 1743.",
      "Defeated the Jacobite rising of Bonnie Prince Charlie at Culloden in 1746.",
      "His eldest son Frederick, Prince of Wales, died before him."
    ]
  },
  {
    id: "george-iii",
    name: "George III",
    house: "Hanover",
    born: { year: 1738, month: 6, day: 4 },
    died: { year: 1820, month: 1, day: 29 },
    reign: { start: 1760, end: 1820 },
    facts: [
      "Reigned for nearly 60 years; Britain lost the American colonies in 1776.",
      "Suffered recurring mental illness; from 1811 his son ruled as Prince Regent.",
      "The Act of Union 1800 united Great Britain and Ireland into the United Kingdom in 1801.",
      "Britain defeated Napoleon at Waterloo in 1815, during his reign."
    ]
  },
  {
    id: "george-iv",
    name: "George IV",
    house: "Hanover",
    born: { year: 1762, month: 8, day: 12 },
    died: { year: 1830, month: 6, day: 26 },
    reign: { start: 1820, end: 1830 },
    facts: [
      "Ruled as Prince Regent from 1811 during his father's illness.",
      "An extravagant patron of the arts; commissioned the Brighton Pavilion.",
      "Catholic Emancipation was passed in 1829, allowing Catholics to sit in Parliament."
    ]
  },
  {
    id: "william-iv",
    name: "William IV",
    house: "Hanover",
    born: { year: 1765, month: 8, day: 21 },
    died: { year: 1837, month: 6, day: 20 },
    reign: { start: 1830, end: 1837 },
    facts: [
      "Called the 'Sailor King' after serving in the Royal Navy.",
      "The Reform Act 1832 greatly widened the franchise.",
      "Slavery was abolished throughout the British Empire in 1833."
    ]
  },
  {
    id: "victoria",
    name: "Victoria",
    house: "Hanover",
    born: { year: 1819, month: 5, day: 24 },
    died: { year: 1901, month: 1, day: 22 },
    reign: { start: 1837, end: 1901 },
    facts: [
      "Reigned for nearly 64 years, the longest British reign until Elizabeth II surpassed it in 2015.",
      "Took the title Empress of India in 1876.",
      "Married Prince Albert; after his death in 1861 she wore black for the rest of her life.",
      "Known as the 'Grandmother of Europe' because her children married into royal houses across the continent."
    ]
  },
  {
    id: "edward-vii",
    name: "Edward VII",
    house: "Saxe-Coburg and Gotha",
    born: { year: 1841, month: 11, day: 9 },
    died: { year: 1910, month: 5, day: 6 },
    reign: { start: 1901, end: 1910 },
    facts: [
      "Heir apparent for over 59 years before becoming king aged 59.",
      "Known as the 'Uncle of Europe' through his children's marriages.",
      "Reformed the army and navy and concluded the Anglo-Japanese Alliance in 1902.",
      "His reign is called the Edwardian era."
    ]
  },
  {
    id: "george-v",
    name: "George V",
    house: "Windsor",
    born: { year: 1865, month: 6, day: 3 },
    died: { year: 1936, month: 1, day: 20 },
    reign: { start: 1910, end: 1936 },
    facts: [
      "The royal house changed its name from Saxe-Coburg and Gotha to Windsor in 1917 because of anti-German feeling in World War I.",
      "Reigned throughout the First World War.",
      "Emperor of India during his reign."
    ]
  },
  {
    id: "edward-viii",
    name: "Edward VIII",
    house: "Windsor",
    born: { year: 1894, month: 6, day: 23 },
    died: { year: 1972, month: 5, day: 28 },
    reign: { start: 1936, end: 1936 },
    facts: [
      "Abdicated in December 1936, after less than a year, to marry the divorced American Wallis Simpson.",
      "The only British monarch to abdicate voluntarily.",
      "As Duke of Windsor he visited Adolf Hitler in Germany in 1937."
    ]
  },
  {
    id: "george-vi",
    name: "George VI",
    house: "Windsor",
    born: { year: 1895, month: 12, day: 14 },
    died: { year: 1952, month: 2, day: 6 },
    reign: { start: 1936, end: 1952 },
    facts: [
      "Reigned through the Second World War; he and the Queen stayed at Buckingham Palace during the Blitz.",
      "Had a stammer, helped by the speech therapist Lionel Logue.",
      "Father of Elizabeth II."
    ]
  },
  {
    id: "elizabeth-ii",
    name: "Elizabeth II",
    house: "Windsor",
    born: { year: 1926, month: 4, day: 21 },
    died: { year: 2022, month: 9, day: 8 },
    reign: { start: 1952, end: 2022 },
    facts: [
      "Became queen aged 25; reigned for over 70 years, the longest reign of any British monarch.",
      "Her coronation in 1953 was the first to be televised.",
      "Celebrated Silver, Golden, Diamond and Platinum jubilees.",
      "Had four children, eight grandchildren and twelve great-grandchildren."
    ]
  },
  {
    id: "charles-iii",
    name: "Charles III",
    house: "Windsor",
    born: { year: 1948, month: 11, day: 14 },
    died: null,
    reign: { start: 2022, end: null },
    living: true,
    facts: [
      "The longest-serving heir apparent in British history, over 70 years.",
      "Acceded aged 73, the oldest British monarch at accession.",
      "Crowned at Westminster Abbey in May 2023, the first coronation in 70 years."
    ]
  }
];
