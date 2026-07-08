document.addEventListener('DOMContentLoaded', () => {
  // Config & State
  const API_BASE = window.location.origin;
  let colorsList = [];
  let dealersList = [];
  let selectedColor = null;
  let currentLang = localStorage.getItem('luxuryLang') || 'en';

  // Map variables
  let mapInstance = null;
  let mapMarkers = [];
  let mapType = 'google'; // 'google' or 'leaflet'
  let userLat = null;
  let userLng = null;

  // Translation dictionary
  const translations = {
    en: {
      navHome: "Home",
      navAbout: "About",
      navProducts: "Products",
      navGallery: "Gallery",
      navDealers: "Our Dealer",
      // Hero
      heroTitle: "The Art of Living in Color",
      heroSubtitle: "Bespoke architectural coatings engineered for exceptional spaces.",
      btnHeroPrimary: "Design Your Space",
      btnHeroSecondary: "Explore Finishes",
      scrollText: "Scroll to explore",
      // Philosophy
      philTag: "Philosophy",
      philTitle: "Crafted for the Discerning Eye",
      philLead: "At Luxury, we believe paint is not merely a cover, but a statement of art. Every shade is meticulously curated by artisans using premium minerals and pigments.",
      philBody: "Our architectural coatings are engineered to interact dynamically with light throughout the day, creating rich depths, tactile finishes, and subtle reflections that breathe life into rooms. We combine craftsmanship with modern ecological sustainability.",
      bullet1Title: "Zero VOC & Eco-Conscious",
      bullet1Desc: "Pure mineral formulations with zero emissions, safe for your home and the environment.",
      bullet2Title: "Refractive Pigment Depth",
      bullet2Desc: "Double-grade natural minerals that bounce light to create deep shadows and luminous highlights.",
      // Finishes
      prodTag: "Signature Finishes",
      prodTitle: "The Architectural Collections",
      card1Cat: "Mineral Velvet",
      card1Title: "Matte Silk",
      card1Desc: "A non-reflective, chalky texture with high washability. Ideal for soft, velvet-like luxury living rooms.",
      card2Cat: "Stucco Italiano",
      card2Title: "Venetian Plaster",
      card2Desc: "Polished marble-dust plaster displaying multi-toned depth and high-sheen classic elegance.",
      card3Cat: "Reflective Lustre",
      card3Title: "Metallic Glaze",
      card3Desc: "Infused with microscopic bronze and brass flakes, creating walls that catch flickering candle and amber lighting.",
      // Visualizer
      visTag: "Interactive Preview",
      visTitle: "Color Your Sanctuary",
      visSubtitle: "Select a curated shade below to see how our luxury finishes transform architectural spaces.",
      paletteTitle: "Curated Palettes",
      paletteDesc: "Hand-selected mineral paints that flow seamlessly across architectural transitions.",
      btnSelectForInquiry: "Select for Consultation",
      // Dealers
      dealerTag: "Boutique Directory",
      dealerTitle: "Our Dealer Network",
      dealerSubtitle: "Find the nearest exclusive distributor showroom in Phnom Penh.",
      // Counters
      counter1Label: "Curated Swatches",
      counter2Label: "Thousand Homes Painted",
      counter3Label: "Years of Mastery",
      // Form
      formTag: "Bespoke Service",
      formTitle: "Request a Private Consultation",
      formSubtitle: "Whether creating a private residence or architectural landmark, our design curators will assist you in formulating custom colors and finishes.",
      labelInqName: "Your Name",
      labelInqEmail: "Email Address",
      labelInqPhone: "Phone Number (Optional)",
      labelInqProjectType: "Project Type",
      labelInqColor: "Selected Palette Color",
      helperInqColor: "Select a color in the Visualizer section above to prefill",
      labelInqMessage: "Project Description & Requirements",
      btnSubmitText: "Submit Request",
      prodSubtitle: "Browse our luxury range of premium architectural coatings and specialty paints.",
      categoryHeaderBox: "Category",
      catBtn1: "Interior/Exterior Paint",
      catBtn2: "Interior Paint",
      catBtn3: "Technical Use",
      catBtn4: "Metal Paint",
      catBtn5: "Primer",
      catBtn6: "Construction Chemicals",
      footerCopy: "© 2026 Luxury Paint. All rights reserved. Architectural Coatings of Distinction.",
      // About Page
      aboutPageTitle: "About Luxury Paint",
      aboutPageSubtitle: "Our history, mission, and dedication to architectural coatings of distinction.",
      aboutSidebarHeader: "About Menu",
      tabTitleCompany: "Company Profile",
      tabTitleVision: "Vision & Mission",
      secTitleCompany: "Company Profile",
      profileP0: "Luxury Paint was founded in 2009 by Mr. AN KIMKONG. Having been in the industry for many years, he saw opportunities to improve product quality and price to help customers save time and money. For this reason, Luxury Paint was established and able to present itself in the paint market. Along with such a fast-growing market, Luxury Paint has been expanding its products and services into other countries as well.",
      profileP1: "Established primarily as a house paint importer, our color paint has grown to be one of the largest privately-owned paint companies in Cambodia and offers a full range of decorative, industrials, condominium, government projects, available in the network of stores throughout Cambodia.",
      profileP2: "Luxury Paint is a privately owned company that has been importing good quality paint and paint services in the region. We clearly understand customers’ needs and our research and development (R&D) team has been putting in efforts and time to produce quality paint with standard safety guides, while at the same time minimizing environmental damage. Customers will continue to enjoy competitive prices because we will continue to invest our budget R&D project to minimize production costs as much as possible.",
      profileP3: "Before distributing products to our main partners or distributors, all products must be carefully inspected under an international standard quality control procedure. All products are internationally recognized in both quality and beauty. For these reasons, Luxury Paint has always been recognized and praised by our customers, especially by large companies.",
      profileP4: "With technology advancement, aligning to provide innovative and high-demanding products to general customers, Luxury Paint has released an automatic color mixing machine, run by a computer, which has the capacity to produce more than 100,000 colors. Making the distribution process even more convenient, we will provide our main partners and distributors such as machines across provinces with the purpose to help our customers save time and budget as well.",
      secTitleVision: "Vision & Mission",
      subTitleVision: "Our Vision",
      visionDesc: "Luxury paint’s vision is to become a leading paint importer in the region, by producing and delivering an extensive portfolio of high-quality interior and exterior paint products, which are safe and environmentally friendly, and more importantly at an affordable price.",
      subTitleMission: "Our Mission",
      missionL0: "Set aside an annual budget for research and development",
      missionL1: "Reduce unnecessary harmful chemical substances contained in our products",
      missionL2: "Invest in new technologies to maintain high-quality products",
      missionL3: "Offer our distributors the solutions to tackle retail problems",
      missionL4: "Regularly conduct market research to meet customers ‘demand",
      missionL5: "Regularly promote and advertise the benefits of our paint products",
      // Gallery Page
      galleryPageTitle: "Luxury Project Gallery",
      galleryPageSubtitle: "A showcase of exceptional architecture and premium coatings of distinction.",
      galleryFilterAll: "All Projects",
      galleryFilterInterior: "Premium Interiors",
      galleryFilterExterior: "Stunning Exteriors",
      galleryFilterSpecialty: "Special Finishes",
      colorBookTag: "Color Fandeck",
      colorBookTitle: "Digital Color Books",
      colorBookSubtitle: "Swipe or click to browse our complete collection of architectural color catalogs."
    },
    kh: {
      navHome: "ទំព័រដើម",
      navAbout: "អំពីយើង",
      navProducts: "ផលិតផល",
      navGallery: "វិចិត្រសាល",
      navDealers: "ដៃគូចែកចាយ",
      // Hero
      heroTitle: "សិល្បៈនៃការរស់នៅជាមួយពណ៌ធម្មជាតិ",
      heroSubtitle: "ថ្នាំលាបស្ថាបត្យកម្មលំដាប់ខ្ពស់ រចនាឡើងសម្រាប់គេហដ្ឋានដ៏វិសេសវិសាលរបស់អ្នក។",
      btnHeroPrimary: "រចនាបន្ទប់របស់អ្នក",
      btnHeroSecondary: "ស្វែងរកប្រភេទថ្នាំលាប",
      scrollText: "អូសចុះក្រោមដើម្បីស្វែងយល់",
      // Philosophy
      philTag: "ទស្សនវិជ្ជា",
      philTitle: "សម្រិតសម្រាំងសម្រាប់ភ្នែកដ៏វៃឆ្លាត",
      philLead: "នៅ Luxury យើងជឿថាថ្នាំលាបមិនមែនគ្រាន់តែជាការបិទបាំងនោះទេ ប៉ុន្តែវាជាសិល្បៈដ៏រស់រវើក។ រាល់ស្រមោលពណ៌នីមួយៗត្រូវបានជ្រើសរើសយ៉ាងយកចិត្តទុកដាក់បំផុតដោយសិល្បករជំនាញ។",
      philBody: "ថ្នាំលាបស្ថាបត្យកម្មលំដាប់ខ្ពស់របស់យើងអាចផ្លាស់ប្តូរទៅតាមពន្លឺថ្ងៃ និងបង្កើតជម្រៅស្រមោល ផ្ដល់នូវភាពស្រស់ស្អាតពេញមួយថ្ងៃ។ យើងរួមបញ្ចូលគ្នានូវសិល្បៈបុរាណ និងចីរភាពបរិស្ថានទំនើប។",
      bullet1Title: "គ្មានជាតិគីមី VOC និងគិតគូរពីបរិស្ថាន",
      bullet1Desc: "រូបមន្តរ៉ែធម្មជាតិសុទ្ធសាធ គ្មានការបំភាយជាតិពុល សុវត្ថិភាពសម្រាប់គេហដ្ឋាន និងបរិស្ថានរបស់អ្នក។",
      bullet2Title: "ជម្រៅពណ៌រស្មីចាំង",
      bullet2Desc: "រ៉ែធម្មជាតិពីរជាន់ដែលជះពន្លឺឡើងវិញ បង្កើតស្រមោលជ្រៅ និងពន្លឺចែងចាំងច្បាស់។",
      // Finishes
      prodTag: "ថ្នាំលាបគំរូពិសេស",
      prodTitle: "បណ្តុំពណ៌បែបស្ថាបត្យកម្ម",
      card1Cat: "សូត្ររ៉ែធម្មជាតិ",
      card1Title: "ក្រណាត់ម៉ាត់សូត្រ (Matte Silk)",
      card1Desc: "វាយនភាពបែបដីឥដ្ឋ មិនចាំងភ្នែក និងងាយស្រួលលាងសម្អាត។ ស័ក្តិសមបំផុតសម្រាប់បន្ទប់ទទួលភ្ញៀវដ៏ប្រណីត។",
      card2Cat: "ស្តុបកូអ៊ីតាលី",
      card2Title: "ម្នាងសិលាភីណេស (Venetian Plaster)",
      card2Desc: "ម្នាងសិលាកិនម៉ត់ពីថ្មម៉ាប បង្ហាញពីជម្រៅពណ៌ច្រើនស្រទាប់ និងភាពប្រណីតបែបបុរាណ។",
      card3Cat: "ពន្លឺជះរស្មី",
      card3Title: "លោហៈធាតុរលោង (Metallic Glaze)",
      card3Desc: "ផ្សំឡើងដោយកម្ទេចសំរិទ្ធ និងលង្ហិនតូចៗ បង្កើតជញ្ជាំងដែលចាំងពន្លឺផ្លេកៗពេលត្រូវពន្លឺភ្លើងទៀន និងអំពូលកក់ក្តៅ។",
      // Visualizer
      visTag: "ការសាកល្បងពណ៌បន្ទប់",
      visTitle: "លាបពណ៌បន្ទប់របស់អ្នក",
      visSubtitle: "ជ្រើសរើសពណ៌លំដាប់ខ្ពស់ខាងក្រោម ដើម្បីមើលការផ្លាស់ប្តូរដ៏អស្ចារ្យនៅក្នុងបន្ទប់របស់អ្នក។",
      paletteTitle: "ក្ដារពណ៌ដែលបានជ្រើសរើស",
      paletteDesc: "ថ្នាំលាបរ៉ែធម្មជាតិដែលផ្តល់លំហូរពណ៌យ៉ាងរលូនរវាងបន្ទប់នីមួយៗ។",
      btnSelectForInquiry: "ជ្រើសរើសសម្រាប់ពិគ្រោះយោបល់",
      // Dealers
      dealerTag: "បញ្ជីហាងចែកចាយ",
      dealerTitle: "បណ្តាញដៃគូចែកចាយរបស់យើង",
      dealerSubtitle: "ស្វែងរកហាងចែកចាយលំដាប់ខ្ពស់ដែលនៅជិតលោកអ្នកបំផុតក្នុងរាជធានីភ្នំពេញ។",
      // Counters
      counter1Label: "ពណ៌គំរូដែលបានសម្រិតសម្រាំង",
      counter2Label: "គេហដ្ឋានរាប់ពាន់ត្រូវបានលាបពណ៌",
      counter3Label: "ឆ្នាំនៃការជំនាញការច្នៃប្រឌិត",
      // Form
      formTag: "សេវាកម្មកម្រិតវីអាយភី",
      formTitle: "ស្នើសុំការពិគ្រោះយោបល់ផ្ទាល់ខ្លួន",
      formSubtitle: "ទោះបីជាការសាងសង់វីឡាឯកជន ឬសំណង់ស្ថាបត្យកម្មធំៗក៏ដោយ អ្នកជំនាញរបស់យើងនឹងជួយលោកអ្នកក្នុងការបង្កើតពណ៌ និងការលាបដ៏ល្អឥតខ្ចោះ។",
      labelInqName: "ឈ្មោះរបស់អ្នក",
      labelInqEmail: "អាសយដ្ឋានអ៊ីមែល",
      labelInqPhone: "លេខទូរស័ព្ទ (ជម្រើស)",
      labelInqProjectType: "ប្រភេទគម្រោង",
      labelInqColor: "ពណ៌ដែលបានជ្រើសរើស",
      helperInqColor: "ជ្រើសរើសពណ៌នៅក្នុងផ្នែក Visualizer ខាងលើដើម្បីបំពេញស្វ័យប្រវត្ត",
      labelInqMessage: "ការពិពណ៌នាអំពីគម្រោង និងតម្រូវការ",
      btnSubmitText: "ផ្ញើសំណើ",
      prodSubtitle: "ស្វែងរកបណ្តុំផលិតផលថ្នាំលាបស្ថាបត្យកម្មលំដាប់កំពូល និងប្រភេទថ្នាំលាបពិសេសរបស់យើង។",
      categoryHeaderBox: "ប្រភេទផលិតផល",
      catBtn1: "ថ្នាំលាបក្នុង/ក្រៅអគារ",
      catBtn2: "ថ្នាំលាបក្នុងអគារ",
      catBtn3: "ថ្នាំលាបលក្ខណៈបច្ចេកទេស",
      catBtn4: "ថ្នាំលាបលោហៈធាតុ",
      catBtn5: "ថ្នាំលាបទ្រនាប់",
      catBtn6: "សារធាតុគីមីសំណង់",
      footerCopy: "© ២០២៦ Luxury Paint។ រក្សាសិទ្ធិគ្រប់យ៉ាង។ ថ្នាំលាបស្ថាបត្យកម្មដ៏វិសេសវិសាល។",
      // About Page
      aboutPageTitle: "អំពី ឡាក់សឺរី ផេន (Luxury Paint)",
      aboutPageSubtitle: "ប្រវត្តិនៃការបង្កើត បេសកកម្ម និងការប្តេជ្ញាចិត្តចំពោះថ្នាំលាបស្ថាបត្យកម្មដ៏វិសេសវិសាល។",
      aboutSidebarHeader: "បញ្ជីអំពីយើង",
      tabTitleCompany: "ប្រវត្តិក្រុមហ៊ុន",
      tabTitleVision: "ចក្ខុវិស័យ និង បេសកកម្ម",
      secTitleCompany: "ប្រវត្តិក្រុមហ៊ុន",
      profileP0: "ក្រុមហ៊ុន Luxury Paint ត្រូវបានបង្កើតឡើងក្នុងឆ្នាំ ២០០៩ ដោយលោក អាន គីមគង់។ ដោយសារធ្លាប់មានបទពិសោធន៍ជាច្រើនឆ្នាំក្នុងវិស័យឧស្សាកម្មនេះ លោកបានមើលឃើញពីឱកាសក្នុងការលើកកម្ពស់គុណភាពផលិតផល និងតម្លៃ ដើម្បីជួយអតិថិជនសន្សំសំចៃពេលវេលា និងថវិកា។ ហេតុផលនេះហើយដែលនាំឲ្យក្រុមហ៊ុន Luxury Paint ត្រូវបានបង្កើតឡើង និងមានវត្តមាននៅក្នុងទីផ្សារថ្នាំលាប។ ស្របជាមួយទីផ្សារដែលរីកលូតលាស់យ៉ាងឆាប់រហ័សនេះ ក្រុមហ៊ុន Luxury Paint ក៏បានពង្រីកផលិតផល និងសេវាកម្មរបស់ខ្លួនទៅកាន់បណ្តាប្រទេសផ្សេងទៀតផងដែរ។",
      profileP1: "ដំបូងឡើយ ក្រុមហ៊ុនត្រូវបានបង្កើតឡើងជាអ្នកនាំចូលថ្នាំលាបគេហដ្ឋាន បន្ទាប់មកថ្នាំលាបពណ៌របស់យើងបានរីកលូតលាស់ក្លាយជាក្រុមហ៊ុនថ្នាំលាបឯកជនធំបំផុតមួយនៅក្នុងប្រទេសកម្ពុជា និងផ្តល់ជូននូវផលិតផលតុបតែង ឧស្សាហកម្ម ខុនដូ គម្រោងរដ្ឋាភិបាលយ៉ាងសម្បូរបែប តាមរយៈបណ្តាញហាងចែកចាយទូទាំងប្រទេសកម្ពុជា។",
      profileP2: "Luxury Paint គឺជាក្រុមហ៊ុនឯកជនមួយដែលនាំចូលថ្នាំលាប និងសេវាកម្មថ្នាំលាបគុណភាពល្អនៅក្នុងតំបន់។ យើងយល់យ៉ាងច្បាស់ពីតម្រូវការរបស់អតិថិជន ហើយក្រុមការងារស្រាវជ្រាវ និងអភិវឌ្ឍន៍ (R&D) របស់យើងបានខិតខំប្រឹងប្រែងអស់ពីកម្លាំងកាយចិត្ត និងពេលវេលាដើម្បីផលិតថ្នាំលាបប្រកបដោយគុណភាពខ្ពស់ ស្របតាមស្តង់ដារសុវត្ថិភាព ខណៈពេលជាមួយគ្នានេះ ក៏ជួយកាត់បន្ថយផលប៉ះពាល់ដល់បរិស្ថានផងដែរ។ អតិថិជននឹងបន្តទទួលបានតម្លៃប្រកួតប្រជែង ពីព្រោះយើងនឹងបន្តវិនិយោគលើគម្រោង R&D ដើម្បីកាត់បន្ថយថ្លៃដើមផលិតឲ្យនៅកម្រិតទាបបំផុតតាមដែលអាចធ្វើទៅបាន។",
      profileP3: "មុននឹងចែកចាយផលិតផលទៅកាន់ដៃគូសំខាន់ៗ ឬភ្នាក់ងារចែកចាយរបស់យើង រាល់ផលិតផលទាំងអស់ត្រូវតែឆ្លងកាត់ការត្រួតពិនិត្យយ៉ាងម៉ត់ចត់បំផុត ក្រោមនីតិវិធីត្រួតពិនិត្យគុណភាពស្តង់ដារអន្តរជាតិ។ ផលិតផលទាំងអស់ត្រូវបានទទួលស្គាល់ជាអន្តរជាតិទាំងគុណភាព និងសោភ័ណភាព។ ដោយសារមូលហេតុទាំងនេះហើយ ទើបក្រុមហ៊ុន Luxury Paint តែងតែទទួលបានការទទួលស្គាល់ និងការកោតសរសើរពីសំណាក់អតិថិជន ជាពិសេសពីក្រុមហ៊ុនធំៗ។",
      profileP4: "ជាមួយនឹងការរីកចម្រើននៃបច្ចេកវិទ្យា ស្របតាមការផ្តល់ជូននូវផលិតផលប្រកបដោយភាពច្នៃប្រឌិត និងតម្រូវការខ្ពស់របស់អតិថិជនទូទៅ ក្រុមហ៊ុន Luxury Paint បានបញ្ចេញម៉ាស៊ីនលាយពណ៌ស្វ័យប្រវត្តដែលដំណើរការដោយកុំព្យូទ័រ ដែលមានសមត្ថភាពលាយពណ៌បានច្រើនជាង ១០០,០០០ ពណ៌។ ដើម្បីធ្វើឲ្យដំណើរការចែកចាយកាន់តែមានភាពងាយស្រួល យើងនឹងផ្តល់ជូនដៃគូសំខាន់ៗ និងភ្នាក់ងារចែកចាយរបស់យើងនូវម៉ាស៊ីនបែបនេះនៅទូទាំងខេត្តក្រុង ក្នុងគោលបំណងជួយអតិថិជនសន្សំពេលវេលា និងថវិកាផងដែរ។",
      secTitleVision: "ចក្ខុវិស័យ និង បេសកកម្ម",
      subTitleVision: "ចក្ខុវិស័យរបស់យើង",
      visionDesc: "ចក្ខុវិស័យរបស់ Luxury Paint គឺដើម្បីក្លាយជាអ្នកនាំចូលថ្នាំលាបឈានមុខគេនៅក្នុងតំបន់ ដោយផលិត និងផ្តល់ជូននូវបណ្តុំផលិតផលថ្នាំលាបក្នុង និងក្រៅអគារប្រកបដោយគុណភាពខ្ពស់ សុវត្ថិភាព និងស្និទ្ធស្នាលជាមួយបរិស្ថាន ហើយអ្វីដែលសំខាន់បំផុតនោះ គឺផ្តល់ជូនក្នុងតម្លៃសមរម្យ។",
      subTitleMission: "បេសកកម្មរបស់យើង",
      missionL0: "គ្រោងថវិកាប្រចាំឆ្នាំសម្រាប់ការស្រាវជ្រាវ និងការអភិវឌ្ឍន៍ (R&D)",
      missionL1: "កាត់បន្ថយសារធាតុគីមីដែលមានគ្រោះថ្នាក់មិនចាំបាច់នៅក្នុងផលិតផលរបស់យើង",
      missionL2: "វិនិយោគលើបច្ចេកវិទ្យាថ្មីៗដើម្បីរក្សាផលិតផលឱ្យមានគុណភាពខ្ពស់",
      missionL3: "ផ្តល់ដំណោះស្រាយដល់ភ្នាក់ងារចែកចាយរបស់យើងដើម្បីដោះស្រាយបញ្ហាលក់រាយ",
      missionL4: "ធ្វើការស្រាវជ្រាវទីផ្សារជាទៀងទាត់ដើម្បីឆ្លើយតបនឹងតម្រូវការរបស់អតិថិជន",
      missionL5: "ផ្សព្វផ្សាយ និងផ្សាយពាណិជ្ជកម្មជាប្រចាំអំពីអត្ថប្រយោជន៍នៃផលិតផលថ្នាំលាបរបស់យើង",
      // Gallery Page
      galleryPageTitle: "វិចិត្រសាលគម្រោងប្រណីត",
      galleryPageSubtitle: "ការបង្ហាញនូវសំណង់ស្ថាបត្យកម្មដ៏វិសេសវិសាល និងការលាបថ្នាំលាបកម្រិតកំពូល។",
      galleryFilterAll: "គម្រោងទាំងអស់",
      galleryFilterInterior: "ផ្នែកខាងក្នុងប្រណីត",
      galleryFilterExterior: "ផ្នែកខាងក្រៅដ៏អស្ចារ្យ",
      galleryFilterSpecialty: "ថ្នាំលាបពិសេស",
      colorBookTag: "កាតាឡុកពណ៌",
      colorBookTitle: "សៀវភៅពណ៌ឌីជីថល",
      colorBookSubtitle: "សូមអូស ឬចុចដើម្បីស្វែងរកសៀវភៅពណ៌ស្ថាបត្យកម្ម និងកាតពណ៌ផ្លូវការរបស់យើង។"
    }
  };

  // DOM Elements
  const header = document.querySelector('.main-header');
  const swatchesGrid = document.getElementById('colorSwatchesGrid');
  const activeColorName = document.getElementById('activeColorName');
  const activeColorHex = document.getElementById('activeColorHex');
  const leftWall = document.getElementById('leftWall');
  const backWall = document.getElementById('backWall');
  
  // Details Panel Elements
  const detailColorName = document.getElementById('detailColorName');
  const detailColorCategory = document.getElementById('detailColorCategory');
  const detailColorDesc = document.getElementById('detailColorDesc');
  const detailColorHex = document.getElementById('detailColorHex');
  const btnSelectForInquiry = document.getElementById('btnSelectForInquiry');
  const inqColorInput = document.getElementById('inqColor');
  
  // Form elements
  const inquiryForm = document.getElementById('inquiryForm');
  const btnSubmitForm = document.getElementById('btnSubmitForm');
  const formStatusMessage = document.getElementById('formStatusMessage');

  // Sticky Header Scroll Effect & Scroll Progress Bar
  const scrollProgress = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Calculate scroll percentage
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
    if (scrollProgress) {
      scrollProgress.style.width = scrolled + '%';
    }
  });

  // 1. Language Toggle Logic
  const langBtn = document.getElementById('langBtn');
  const langDropdown = document.getElementById('langDropdown');
  const activeLangFlag = document.getElementById('activeLangFlag');
  const activeLangText = document.getElementById('activeLangText');

  if (langBtn && langDropdown) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langDropdown.classList.toggle('show');
    });

    document.addEventListener('click', () => {
      langDropdown.classList.remove('show');
    });

    document.querySelectorAll('.lang-option').forEach(option => {
      option.addEventListener('click', (e) => {
        e.preventDefault();
        const selectedLang = option.getAttribute('data-lang');
        setLanguage(selectedLang);
      });
    });
  }

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('luxuryLang', lang);

    // Update switcher UI
    document.querySelectorAll('.lang-option').forEach(opt => {
      opt.classList.remove('active');
      if (opt.getAttribute('data-lang') === lang) {
        opt.classList.add('active');
      }
    });

    if (lang === 'kh') {
      activeLangFlag.src = "https://flagcdn.com/w20/kh.png";
      activeLangFlag.alt = "Khmer";
      activeLangText.textContent = "KH";
      document.body.classList.add('lang-kh');
    } else {
      activeLangFlag.src = "https://flagcdn.com/w20/gb.png";
      activeLangFlag.alt = "English";
      activeLangText.textContent = "EN";
      document.body.classList.remove('lang-kh');
    }

    // Translate all elements with matching IDs
    const dict = translations[lang];
    for (const [id, value] of Object.entries(dict)) {
      const el = document.getElementById(id);
      if (el) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          // Use placeholder translation if empty
          if (el.id === 'inqName') el.placeholder = lang === 'kh' ? 'ឈ្មោះរបស់អ្នក' : 'Your Name';
          if (el.id === 'inqEmail') el.placeholder = lang === 'kh' ? 'អាសយដ្ឋានអ៊ីមែល' : 'Email Address';
          if (el.id === 'inqPhone') el.placeholder = lang === 'kh' ? 'លេខទូរស័ព្ទ (ជម្រើស)' : 'Phone Number (Optional)';
          if (el.id === 'inqMessage') el.placeholder = lang === 'kh' ? 'ការពិពណ៌នាអំពីគម្រោង និងតម្រូវការ' : 'Project Description & Requirements';
        } else {
          el.textContent = value;
        }
      }
    }

    // Select input project type option translation
    const projTypeEl = document.getElementById('inqProjectType');
    if (projTypeEl) {
      projTypeEl.options[0].text = lang === 'kh' ? 'ផ្ទះវីឡា និងផ្ទះល្វែង' : 'Residential Villa';
      projTypeEl.options[1].text = lang === 'kh' ? 'អគារពាណិជ្ជកម្ម និងហាងលក់ទំនិញ' : 'Commercial / Retail';
      projTypeEl.options[2].text = lang === 'kh' ? 'សំណង់បេតិកភណ្ឌ និងការជួសជុល' : 'Heritage / Restoration';
    }
  }

  // Initial translation trigger
  setLanguage(currentLang);

  // 2. Fetch and initialize luxury colors
  async function fetchColors() {
    try {
      const response = await fetch(`${API_BASE}/api/colors`);
      if (!response.ok) throw new Error('Failed to load colors');
      
      colorsList = await response.json();
      if (swatchesGrid) {
        renderSwatches();
        // Auto-select first color
        if (colorsList.length > 0) {
          selectColor(colorsList[0]);
        }
      }
    } catch (err) {
      console.error(err);
      if (swatchesGrid) {
        swatchesGrid.innerHTML = `
          <div class="swatch-loading text-danger">
            <i class="fa-solid fa-circle-exclamation"></i> Error loading paint catalog.
          </div>
        `;
      }
    }
  }

  // 3. Render color swatches
  function renderSwatches() {
    swatchesGrid.innerHTML = '';
    
    colorsList.forEach(color => {
      const button = document.createElement('button');
      button.className = 'swatch-btn';
      button.style.backgroundColor = color.hex;
      button.setAttribute('data-id', color.id);
      button.setAttribute('title', color.name);
      
      const overlay = document.createElement('span');
      overlay.className = 'swatch-name-overlay';
      overlay.textContent = color.name;
      
      button.appendChild(overlay);
      button.addEventListener('click', () => {
        selectColor(color);
      });
      swatchesGrid.appendChild(button);
    });
  }

  // 4. Handle Color Selection
  function selectColor(color) {
    selectedColor = color;
    
    document.querySelectorAll('.swatch-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-id') === color.id) {
        btn.classList.add('active');
      }
    });

    if (leftWall && backWall) {
      leftWall.style.fill = color.hex;
      backWall.style.fill = color.hex;
    }

    if (activeColorName) activeColorName.textContent = color.name;
    if (activeColorHex) activeColorHex.textContent = color.hex;

    if (detailColorName) detailColorName.textContent = color.name;
    if (detailColorCategory) detailColorCategory.textContent = color.category;
    if (detailColorDesc) detailColorDesc.textContent = color.description;
    if (detailColorHex) detailColorHex.textContent = color.hex;
  }

  // 5. Connect select buttons to prefill inquiry color input
  if (btnSelectForInquiry) {
    btnSelectForInquiry.addEventListener('click', () => {
      if (selectedColor && inqColorInput) {
        inqColorInput.value = selectedColor.name;
        inqColorInput.dispatchEvent(new Event('input', { bubbles: true }));
        const consultationEl = document.getElementById('consultation');
        if (consultationEl) consultationEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // 6. Handle Consultation Form Submission
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('inqName').value.trim();
      const email = document.getElementById('inqEmail').value.trim();
      const phone = document.getElementById('inqPhone').value.trim();
      const projectType = document.getElementById('inqProjectType').value;
      const preferredColor = inqColorInput.value.trim();
      const message = document.getElementById('inqMessage').value.trim();

      btnSubmitForm.classList.add('loading');
      btnSubmitForm.disabled = true;
      formStatusMessage.className = 'form-status-message';
      formStatusMessage.style.display = 'none';

      try {
        const response = await fetch(`${API_BASE}/api/inquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, projectType, preferredColor, message })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          formStatusMessage.textContent = currentLang === 'kh' 
            ? 'សូមអរគុណ។ សំណើពិគ្រោះយោបល់របស់អ្នកត្រូវបានបញ្ជូនរួចរាល់។ អ្នករៀបចំសោភ័ណភាពរបស់យើងនឹងទាក់ទងទៅលោកអ្នកក្នុងពេលឆាប់ៗនេះ។' 
            : 'Thank you. Your bespoke inquiry has been received. Our curator will contact you shortly.';
          formStatusMessage.classList.add('success');
          inquiryForm.reset();
          inqColorInput.value = '';
          inqColorInput.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          throw new Error(result.error || 'Something went wrong. Please try again.');
        }
      } catch (err) {
        formStatusMessage.textContent = err.message || 'Server connection failed.';
        formStatusMessage.classList.add('error');
      } finally {
        btnSubmitForm.classList.remove('loading');
        btnSubmitForm.disabled = false;
      }
    });
  }

  // 7. Dealers Fetching & Map System
  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  async function fetchDealers() {
    try {
      const response = await fetch(`${API_BASE}/api/dealers`);
      if (!response.ok) throw new Error('Failed to fetch dealer network');
      dealersList = await response.json();
      
      // Request user location to sort closest dealer first
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
          userLat = position.coords.latitude;
          userLng = position.coords.longitude;
          
          console.log(`Detected customer location: ${userLat}, ${userLng}`);
          
          // Calculate distance for each dealer
          dealersList.forEach(dealer => {
            dealer.distance = getDistance(userLat, userLng, parseFloat(dealer.lat), parseFloat(dealer.lng));
          });
          
          // Sort closest first
          dealersList.sort((a, b) => a.distance - b.distance);
          
          renderDealers();
          if (window.initMap) {
            window.initMap();
          }
        }, err => {
          console.warn("User geolocation denied or failed. Defaulting to Phnom Penh.", err);
          renderDealers();
          if (window.initMap) {
            window.initMap();
          }
        }, { timeout: 6000, enableHighAccuracy: false });
      } else {
        renderDealers();
        if (window.initMap) {
          window.initMap();
        }
      }
    } catch (err) {
      console.error(err);
      const panel = document.getElementById('dealersListPanel');
      if (panel) {
        panel.innerHTML = `
          <p class="text-danger" style="padding: 20px;">Error loading dealer registry.</p>
        `;
      }
    }
  }

  function renderDealers() {
    const listPanel = document.getElementById('dealersListPanel');
    listPanel.innerHTML = '';

    if (dealersList.length === 0) {
      listPanel.innerHTML = `<p class="text-center" style="padding: 30px; color: var(--color-text-muted);">No dealer locations found.</p>`;
      return;
    }

    dealersList.forEach((dealer, index) => {
      const card = document.createElement('div');
      card.className = `dealer-card ${index === 0 ? 'active' : ''}`;
      card.setAttribute('data-id', dealer.id);
      
      card.innerHTML = `
        <h3>${dealer.name}</h3>
        <p class="dealer-address">${dealer.address}</p>
        ${dealer.phone ? `<p class="dealer-phone"><i class="fa-solid fa-phone"></i> ${dealer.phone}</p>` : ''}
        <div style="margin-top: 12px; display: flex; gap: 8px;">
          <a href="https://www.google.com/maps/dir/?api=1&destination=${dealer.lat},${dealer.lng}" target="_blank" class="btn-directions" style="display:inline-flex; align-items:center; gap:6px; background: #e28743; color:white; padding:6px 12px; font-size:0.75rem; border-radius:6px; text-decoration:none; font-weight:700; transition: opacity 0.2s;">
            <i class="fa-solid fa-diamond-turn-right"></i> Directions
          </a>
        </div>
      `;

      card.addEventListener('click', () => {
        focusDealer(dealer);
      });

      const dirBtn = card.querySelector('.btn-directions');
      if (dirBtn) {
        dirBtn.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      listPanel.appendChild(card);
    });
  }

  function focusDealer(dealer) {
    // Highlight list item
    document.querySelectorAll('.dealer-card').forEach(card => {
      card.classList.remove('active');
      if (card.getAttribute('data-id') === dealer.id) {
        card.classList.add('active');
        // Scroll card into view inside panel smoothly
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    // Pan map to coordinates
    const lat = parseFloat(dealer.lat);
    const lng = parseFloat(dealer.lng);

    if (mapInstance) {
      if (mapType === 'google') {
        mapInstance.panTo({ lat, lng });
        mapInstance.setZoom(15);
      } else if (mapType === 'leaflet') {
        mapInstance.setView([lat, lng], 15, { animate: true });
      }
    }
  }

  // Global callback for map rendering - defaulting entirely to Leaflet.js
  window.initMap = function() {
    initLeafletMap();
  };

  // Intercept Google Maps authentication errors (invalid key, restricted domain, or billing issues)
  window.gm_authFailure = function() {
    console.warn("Google Maps authentication failed. Hot-swapping to Leaflet.js fallback...");
    initLeafletMap();
  };

  function initLeafletMap() {
    let mapEl = document.getElementById('map');
    if (!mapEl) return;
    
    // Completely clear Google Maps DOM pollution by replacing the element with a fresh clone!
    const newMapEl = mapEl.cloneNode(false);
    newMapEl.innerHTML = '';
    mapEl.parentNode.replaceChild(newMapEl, mapEl);
    mapEl = newMapEl;
    
    // Destroy previous Leaflet mapInstance if any
    if (mapInstance && typeof mapInstance.remove === 'function') {
      try { mapInstance.remove(); } catch(e) {}
    }
    
    let centerCoords = [11.5564, 104.9282];
    if (userLat && userLng) {
      centerCoords = [userLat, userLng];
    } else if (dealersList.length > 0) {
      centerCoords = [parseFloat(dealersList[0].lat), parseFloat(dealersList[0].lng)];
    }
    
    try {
      if (typeof L === 'undefined') {
        console.error("Leaflet map library is not loaded.");
        return;
      }
      
      const cambodiaBounds = L.latLngBounds([9.9, 102.3], [14.7, 107.7]);
      mapInstance = L.map('map', {
        maxBounds: cambodiaBounds,
        maxBoundsViscosity: 0.8,
        minZoom: 7,
        maxZoom: 18
      }).setView(centerCoords, userLat ? 14 : 8);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 18,
        minZoom: 7
      }).addTo(mapInstance);
      
      mapType = 'leaflet';
      renderMapMarkers();
    } catch (e) {
      console.error("Leaflet initialization crash:", e);
    }
  }

  function renderMapMarkers() {
    if (!mapInstance || dealersList.length === 0) return;

    // Clear old markers if any
    if (mapType === 'google') {
      mapMarkers.forEach(m => m.setMap(null));
    } else {
      mapMarkers.forEach(m => m.remove());
    }
    mapMarkers = [];

    // Initialize bounds tracking to show all pins on screen
    let googleBounds = null;
    let leafletBounds = [];
    if (mapType === 'google') {
      googleBounds = new google.maps.LatLngBounds();
      if (userLat && userLng) {
        googleBounds.extend(new google.maps.LatLng(userLat, userLng));
      }
    } else {
      if (userLat && userLng) {
        leafletBounds.push([userLat, userLng]);
      }
    }

    // 1. Draw customer Geolocation pin if available
    if (userLat && userLng) {
      if (mapType === 'google') {
        const userMarker = new google.maps.Marker({
          position: { lat: userLat, lng: userLng },
          map: mapInstance,
          title: "You are here",
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: "#3B82F6", // Luminous blue user pin
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "#FFFFFF"
          }
        });
        const userInfoWindow = new google.maps.InfoWindow({
          content: `<div style="padding:5px; font-family:sans-serif; font-size:0.85rem; font-weight:700; color:#1e3a8a;">You are here</div>`
        });
        userMarker.addListener('click', () => userInfoWindow.open(mapInstance, userMarker));
        mapMarkers.push(userMarker);
      } else if (mapType === 'leaflet') {
        const userMarker = L.marker([userLat, userLng], {
          icon: L.divIcon({
            html: `<div style="background-color:#3B82F6; width:14px; height:14px; border-radius:50%; border:2px solid white; box-shadow:0 0 10px rgba(59,130,246,0.8); animation: markerPulse 1.5s infinite;"></div>`,
            className: 'user-location-marker',
            iconSize: [14, 14],
            iconAnchor: [7, 7]
          })
        }).addTo(mapInstance).bindPopup("<b>You are here</b>");
        mapMarkers.push(userMarker);
      }
    }

    // 2. Draw dealer pins
    dealersList.forEach((dealer, index) => {
      const lat = parseFloat(dealer.lat);
      const lng = parseFloat(dealer.lng);

      if (isNaN(lat) || isNaN(lng)) return;

      // Extend bounds to cover this dealer location
      if (mapType === 'google') {
        googleBounds.extend(new google.maps.LatLng(lat, lng));
      } else {
        leafletBounds.push([lat, lng]);
      }

      if (mapType === 'google') {
        // Place Google Map Marker
        const marker = new google.maps.Marker({
          position: { lat, lng },
          map: mapInstance,
          title: dealer.name,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 7,
            fillColor: "#C5A059",
            fillOpacity: 1,
            strokeWeight: 1.5,
            strokeColor: "#FFFFFF"
          }
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 5px; font-family: sans-serif;">
              <h3 style="margin:0 0 5px 0; font-family:'Outfit',sans-serif; font-size:1rem; color:var(--color-dark);">${dealer.name}</h3>
              <p style="margin:0 0 5px 0; font-size:0.8rem; color:#6b7280; max-width: 250px; line-height: 1.3;">${dealer.address}</p>
              ${dealer.phone ? `<p style="margin:0 0 8px 0; font-size:0.8rem; font-weight:600; color:var(--color-accent);"><i class="fa-solid fa-phone"></i> ${dealer.phone}</p>` : ''}
              <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" style="display:inline-flex; align-items:center; gap:6px; background: #e28743; color:white; padding:6px 12px; font-size:0.75rem; border-radius:6px; text-decoration:none; font-weight:700;">
                <i class="fa-solid fa-diamond-turn-right"></i> Directions
              </a>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(mapInstance, marker);
          focusDealer(dealer);
        });

        mapMarkers.push(marker);
      } else if (mapType === 'leaflet') {
        // Place Leaflet Marker
        const customDivIcon = L.divIcon({
          html: `<div class="custom-marker-circle ${index === 0 ? 'custom-marker-active' : ''}" style="background-color:#C5A059; width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 0 8px rgba(0,0,0,0.3);"></div>`,
          className: 'custom-leaflet-marker',
          iconSize: [12, 12],
          iconAnchor: [6, 6]
        });

        const marker = L.marker([lat, lng], { icon: customDivIcon }).addTo(mapInstance);
        
        marker.bindPopup(`
          <div style="font-family:'Inter',sans-serif;">
            <h3 style="margin:0 0 5px 0; font-family:'Outfit',sans-serif; font-size:0.95rem; font-weight:700;">${dealer.name}</h3>
            <p style="margin:0 0 5px 0; font-size:0.78rem; color:#6b7280; line-height:1.3; max-width: 220px;">${dealer.address}</p>
            ${dealer.phone ? `<p style="margin:0 0 8px 0; font-size:0.78rem; font-weight:600; color:#C5A059;"><i class="fa-solid fa-phone"></i> ${dealer.phone}</p>` : ''}
            <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" style="display:inline-flex; align-items:center; gap:6px; background: #e28743; color:white; padding:6px 12px; font-size:0.72rem; border-radius:6px; text-decoration:none; font-weight:700;">
              <i class="fa-solid fa-diamond-turn-right"></i> Directions
            </a>
          </div>
        `);

        marker.on('click', () => {
          focusDealer(dealer);
          
          // Toggle active marker pulse style class manually in Leaflet DOM
          document.querySelectorAll('.custom-marker-circle').forEach(circle => {
            circle.classList.remove('custom-marker-active');
          });
          const element = marker.getElement();
          if (element) {
            const circle = element.querySelector('.custom-marker-circle');
            if (circle) circle.classList.add('custom-marker-active');
          }
        });

        mapMarkers.push(marker);
      }
    });

    // 3. Automatically adjust zoom and position bounds to display ALL pins on the map
    if (mapType === 'google' && googleBounds) {
      mapInstance.fitBounds(googleBounds);
    } else if (mapType === 'leaflet' && leafletBounds.length > 0) {
      mapInstance.fitBounds(leafletBounds, { padding: [40, 40] });
    }
  }

  // 8. Scroll Reveal Animation using Intersection Observer
  const revealElements = document.querySelectorAll('.scroll-reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // 9. Animated Counters using Intersection Observer
  const counters = document.querySelectorAll('.counter-number');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseInt(counter.getAttribute('data-target'), 10);
        let count = 0;
        const speed = 2000 / target;

        const updateCount = () => {
          count++;
          counter.textContent = count + (counter.getAttribute('data-target') === '10' ? 'k+' : '+');
          if (count < target) {
            setTimeout(updateCount, speed);
          } else {
            counter.textContent = target + (counter.getAttribute('data-target') === '10' ? 'k+' : '+');
          }
        };

        updateCount();
        counterObserver.unobserve(counter);
      }
    });
  }, {
    threshold: 0.5
  });

  counters.forEach(c => counterObserver.observe(c));

  // 7a. Products Catalog logic (Scraped base products without duplication)
  let baseProductsList = [];
  let generated100ProductsList = [];
  let activeCategory = 'Interior/Exterior Paint';

  async function fetchProducts() {
    try {
      const response = await fetch(`${API_BASE}/api/products`);
      if (!response.ok) throw new Error('Failed to load products');
      baseProductsList = await response.json();
      
      // Directly render the actual products list
      generated100ProductsList = baseProductsList;
      
      renderProductsCatalog();
    } catch (err) {
      console.error(err);
      document.getElementById('catalogGrid').innerHTML = `
        <div class="swatch-loading text-danger">
          <i class="fa-solid fa-circle-exclamation"></i> Error loading products catalogue.
        </div>
      `;
    }
  }

  function renderProductsCatalog() {
    const catalogGrid = document.getElementById('catalogGrid');
    if (!catalogGrid) return;
    
    catalogGrid.innerHTML = '';
    
    const filtered = generated100ProductsList.filter(p => p.category === activeCategory);
    
    if (filtered.length === 0) {
      catalogGrid.innerHTML = `<div class="swatch-loading text-center" style="grid-column: 1/-1; padding: 40px; color: var(--color-text-muted);">No products found in this category.</div>`;
      return;
    }
    
    filtered.forEach(product => {
      // Use the exact scraped WordPress upload URL
      const imgUrl = product.image;
      
      const card = document.createElement('div');
      card.className = 'product-card';
      card.setAttribute('data-neon', product.color);
      
      card.innerHTML = `
        <div class="product-image-frame">
          <img src="${imgUrl}" alt="${product.name}" class="product-bucket-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          
          <!-- CSS 3D Paint Bucket Fallback (Lights up on hover) -->
          <div class="css-paint-bucket" style="display: none;">
            <div class="bucket-lid"></div>
            <div class="bucket-label bg-${product.color}">
              <span class="bucket-brand">LUXURY</span>
              <span class="bucket-badge">${product.badge}</span>
              <span class="bucket-name">${product.tag}</span>
              <div class="bucket-icons">
                <span class="bucket-icon-dot"></span>
                <span class="bucket-icon-dot"></span>
                <span class="bucket-icon-dot"></span>
              </div>
            </div>
            <div class="bucket-rim"></div>
          </div>
        </div>
        <h4>${product.name}</h4>
        <p class="product-spec">${product.spec}</p>
        <span class="product-size-tag">${product.badge}</span>
      `;
      
      card.addEventListener('click', () => {
        openProductModal(product);
      });
      
      catalogGrid.appendChild(card);
    });
  }

  function openProductModal(product) {
    const productModal = document.getElementById('productModal');
    if (!productModal) return;
    
    // Dynamic translations for labels inside product details modal
    const lblInfo = document.getElementById('lblInfo');
    const lblFeatures = document.getElementById('lblFeatures');
    const lblUsage = document.getElementById('lblUsage');
    const lblPackaging = document.getElementById('lblPackaging');
    const downloadBtn = document.getElementById('modalProductDownload');
    const catTag = document.getElementById('modalProductCatTag');

    if (lblInfo) lblInfo.innerText = currentLang === 'kh' ? 'ព័ត៌មានលម្អិត' : 'Information';
    if (lblFeatures) lblFeatures.innerText = currentLang === 'kh' ? 'លក្ខណៈពិសេស និងអត្ថប្រយោជន៍' : 'Features & Benefits';
    if (lblUsage) lblUsage.innerText = currentLang === 'kh' ? 'ការណែនាំអំពីការប្រើប្រាស់' : 'Recommended Usage';
    if (lblPackaging) lblPackaging.innerText = currentLang === 'kh' ? 'ទំហំវេចខ្ចប់ដែលមាន' : 'Available Packaging';
    
    if (catTag) {
      if (currentLang === 'kh') {
        const catMap = {
          'Interior/Exterior Paint': 'ថ្នាំលាបក្នុង/ក្រៅអគារ',
          'Interior Paint': 'ថ្នាំលាបក្នុងអគារ',
          'Technical Use': 'ថ្នាំលាបលក្ខណៈបច្ចេកទេស',
          'Metal Paint': 'ថ្នាំលាបលោហៈធាតុ',
          'Primer': 'ថ្នាំលាបទ្រនាប់',
          'Construction Chemicals': 'សារធាតុគីមីសំណង់'
        };
        catTag.innerText = catMap[product.category] || 'ផលិតផលថ្នាំលាបប្រណីត';
      } else {
        catTag.innerText = product.category;
      }
    }

    document.getElementById('modalProductTitle').innerText = product.name;
    document.getElementById('modalProductImage').src = product.image;
    document.getElementById('modalProductImage').alt = product.name;
    document.getElementById('modalProductInfo').innerText = product.info || '';
    document.getElementById('modalProductUsage').innerText = product.usage || '';
    document.getElementById('modalProductPackaging').innerText = product.packaging || product.badge || '';
    
    // Set features as checkmarked list items
    const featuresList = document.getElementById('modalProductFeatures');
    featuresList.innerHTML = '';
    if (product.features && product.features.length > 0) {
      product.features.forEach(feat => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fa-solid fa-square-check"></i> <span>${feat}</span>`;
        featuresList.appendChild(li);
      });
    }
    
    // Set download PDF
    if (downloadBtn) {
      downloadBtn.href = product.pdf || '#';
      downloadBtn.innerHTML = currentLang === 'kh' ? '<i class="fa-solid fa-file-pdf"></i> ទាញយកសន្លឹកទិន្នន័យបច្ចេកទេស (TDS)' : '<i class="fa-solid fa-file-pdf"></i> Download Technical Data Sheet (TDS)';
      if (!product.pdf) {
        downloadBtn.style.display = 'none';
      } else {
        downloadBtn.style.display = 'inline-flex';
      }
    }
    
    productModal.classList.add('show');
  }

  // Product details modal controls
  const productModal = document.getElementById('productModal');
  const productModalClose = document.getElementById('productModalClose');
  if (productModalClose && productModal) {
    productModalClose.addEventListener('click', () => {
      productModal.classList.remove('show');
    });
    
    productModal.addEventListener('click', (e) => {
      if (e.target === productModal) {
        productModal.classList.remove('show');
      }
    });
  }

  // About Page Submenus Switching
  const aboutSidebarList = document.getElementById('aboutSidebarList');
  if (aboutSidebarList) {
    const aboutTabs = aboutSidebarList.querySelectorAll('.cat-btn');
    const secCompany = document.getElementById('aboutSecCompany');
    const secVision = document.getElementById('aboutSecVision');
    
    aboutTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        aboutTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const targetTab = tab.getAttribute('data-tab');
        if (targetTab === 'company') {
          if (secCompany) secCompany.style.display = 'block';
          if (secVision) secVision.style.display = 'none';
        } else if (targetTab === 'vision') {
          if (secCompany) secCompany.style.display = 'none';
          if (secVision) secVision.style.display = 'block';
        }
      });
    });
  }

  // Bind category sidebar buttons on products page
  const categoryList = document.getElementById('categoryList');
  if (categoryList) {
    const catButtons = categoryList.querySelectorAll('.cat-btn');
    catButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        catButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        activeCategory = btn.getAttribute('data-category');
        renderProductsCatalog();
      });
    });
  }

  // Mobile Menu Toggle drawer with Icon Toggling & Auto-Close Actions
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isActive = navMenu.classList.toggle('active');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        if (isActive) {
          icon.classList.remove('fa-bars');
          icon.classList.add('fa-xmark');
        } else {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    });

    // Auto-close menu drawer when any link is clicked
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = menuToggle.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      });
    });
  }

  // Auto-prefill Consultation Form Color from query params (e.g., from Gallery page)
  const urlParams = new URLSearchParams(window.location.search);
  const prefillColor = urlParams.get('prefill');
  if (prefillColor && inqColorInput) {
    inqColorInput.value = prefillColor;
    inqColorInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ==========================================================================
  // DYNAMIC GLOBAL FESTIVE THEMES PLATFORM ENGINE (CNY / KNY)
  // ==========================================================================
  async function initFestiveThemes() {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const settings = await res.json();
        applyThemePlate(settings.activeTheme);
      }
    } catch (err) {
      console.error('Error loading festive theme settings:', err);
    }
  }

  function applyThemePlate(theme) {
    const existingStyle = document.getElementById('festive-theme-styles');
    if (existingStyle) existingStyle.remove();
    
    const existingDecor = document.querySelectorAll('.festive-decor-element');
    existingDecor.forEach(el => el.remove());
    
    document.body.classList.remove('theme-cny', 'theme-kny', 'theme-water');

    if (theme === 'default' || !theme) return;

    const styleEl = document.createElement('style');
    styleEl.id = 'festive-theme-styles';

    if (theme === 'cny') {
      document.body.classList.add('theme-cny');
      styleEl.textContent = `
        :root {
          --color-dark: #660000 !important;
          --color-bg-main: #1F0000 !important;
          --color-card-bg: rgba(0, 0, 0, 0.78) !important;
          --color-card-border: rgba(255, 215, 0, 0.2) !important;
          --color-accent: #FFD700 !important;
          --color-accent-hover: #FFA500 !important;
          --color-accent-glow: rgba(255, 215, 0, 0.45) !important;
          --color-accent-light: rgba(255, 215, 0, 0.12) !important;
          --color-text-body: #FFFFFF !important;
          --color-text-main: #FFFFFF !important;
          --color-text-muted: #FFD700 !important;
          --color-white: #FFFFFF !important;
          --color-gray-border: rgba(255, 215, 0, 0.15) !important;
        }
        
        /* 100x cooler CNY adjustments */
        body.theme-cny {
          background-image: radial-gradient(circle at 50% 30%, #3a0000 0%, #150000 100%) !important;
        }
        
        body.theme-cny .main-header {
          background: rgba(43, 0, 0, 0.95) !important;
          border-bottom: 1px solid rgba(255, 215, 0, 0.18) !important;
        }

        body.theme-cny .nav-link,
        body.theme-cny .nav-link[data-color] {
          background: rgba(255, 215, 0, 0.03) !important;
          border: 1px solid rgba(255, 215, 0, 0.08) !important;
          color: #FFB88A !important;
          text-shadow: none !important;
          box-shadow: none !important;
        }

        body.theme-cny .nav-link.active,
        body.theme-cny .nav-link:hover,
        body.theme-cny .nav-link[data-color].active,
        body.theme-cny .nav-link[data-color]:hover {
          background: rgba(255, 215, 0, 0.12) !important;
          border-color: #FFD700 !important;
          color: #FFD700 !important;
          box-shadow: 0 0 15px rgba(255, 215, 0, 0.25) !important;
          text-shadow: 0 0 8px rgba(255, 215, 0, 0.45) !important;
        }

        body.theme-cny .btn-primary {
          background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%) !important;
          color: #2b0000 !important;
          font-weight: 900 !important;
          box-shadow: 0 4px 20px rgba(255, 215, 0, 0.4) !important;
        }

        body.theme-cny .shimmer-gold {
          background: linear-gradient(135deg, #FFF 0%, #FFD700 50%, #FFA500 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* 100x Cooler Black See-Through Glass text card boxes */
        body.theme-cny .philosophy-text,
        body.theme-cny .color-details-card,
        body.theme-cny .dealers-list-panel,
        body.theme-cny .consultation-info,
        body.theme-cny .about-text-block,
        body.theme-cny .project-card-body,
        body.theme-cny .product-modal-container,
        body.theme-cny .counters-section,
        body.theme-cny .catalog-grid .product-mode {
          background: rgba(0, 0, 0, 0.78) !important;
          backdrop-filter: blur(25px) !important;
          -webkit-backdrop-filter: blur(25px) !important;
          padding: 25px !important;
          border-radius: 16px !important;
          border: 1px solid rgba(255, 215, 0, 0.25) !important;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.6) !important;
          color: #ffffff !important;
        }

        body.theme-cny .philosophy-text h2,
        body.theme-cny .philosophy-text h3,
        body.theme-cny .color-details-card h4,
        body.theme-cny .dealers-list-panel h3,
        body.theme-cny .consultation-info h2,
        body.theme-cny .about-text-block h2,
        body.theme-cny .product-modal-container h2,
        body.theme-cny .counters-section .counter-number {
          color: #FFD700 !important;
          text-shadow: 0 0 6px rgba(255, 215, 0, 0.3) !important;
        }

        body.theme-cny .philosophy-text p,
        body.theme-cny .color-details-card p,
        body.theme-cny .consultation-info p,
        body.theme-cny .about-text-block p,
        body.theme-cny .product-modal-container p,
        body.theme-cny .project-card-body h4 {
          color: #ffffff !important;
        }

        body.theme-cny .section-subtitle,
        body.theme-cny .panel-desc,
        body.theme-cny .form-group input,
        body.theme-cny .form-group textarea,
        body.theme-cny .form-group label {
          color: #ffffff !important;
        }

        @keyframes sway {
          0% { transform: rotate(-6deg); }
          100% { transform: rotate(6deg); }
        }
        
        .cny-lantern-left, .cny-lantern-right {
          position: fixed;
          top: 0;
          z-index: 10000;
          width: 85px;
          height: 160px;
          pointer-events: none;
          transform-origin: top center;
          animation: sway 3.2s ease-in-out infinite alternate;
          filter: drop-shadow(0 5px 15px rgba(230, 0, 0, 0.4));
        }
        
        .cny-lantern-left { left: 45px; }
        .cny-lantern-right { right: 45px; }
        
        /* Interactive greeting banner design */
        .festive-greeting-banner {
          position: fixed;
          top: -120px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10005;
          max-width: 620px;
          width: calc(100% - 40px);
          background: rgba(35, 0, 0, 0.95);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border: 1px solid #FFD700;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 215, 0, 0.25);
          border-radius: 50px;
          padding: 16px 30px;
          transition: top 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .festive-greeting-banner.show {
          top: 90px;
        }
        
        .festive-banner-content {
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
        }
        
        .festive-icon {
          font-size: 2.5rem;
          filter: drop-shadow(0 0 8px #FFD700);
          animation: sway 2.5s ease-in-out infinite alternate;
        }
        
        .festive-text-block h3 {
          font-family: var(--font-headings);
          font-size: 1.05rem;
          font-weight: 900;
          color: #ffffff;
          margin-bottom: 4px;
          letter-spacing: 0.05em;
        }
        
        .festive-text-block p {
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: #FFEBD6;
          margin: 0;
          line-height: 1.45;
        }
        
        .festive-close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.4);
          font-size: 1.8rem;
          cursor: pointer;
          position: absolute;
          right: -10px;
          top: 50%;
          transform: translateY(-50%);
          transition: color 0.2s;
        }
        
        .festive-close-btn:hover {
          color: #FFD700;
        }
        
        .cny-blossom {
          position: fixed;
          pointer-events: none;
          z-index: 9999;
          animation: driftDown 8.5s linear infinite;
        }

        @keyframes driftDown {
          0% { transform: translateY(-50px) rotate(0deg) scale(0.8); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(105vh) translateX(var(--drift-x)) rotate(360deg) scale(1.2); opacity: 0; }
        }
      `;
      document.head.appendChild(styleEl);
      injectCnyLanterns();
      startConfettiBlossom();
      injectGreetingBanner('cny');

    } else if (theme === 'kny') {
      document.body.classList.add('theme-kny');
      styleEl.textContent = `
        :root {
          --color-dark: #003F17 !important;
          --color-bg-main: #001A09 !important;
          --color-card-bg: rgba(0, 0, 0, 0.78) !important;
          --color-card-border: rgba(229, 169, 60, 0.25) !important;
          --color-accent: #E5A93C !important;
          --color-accent-hover: #FFC062 !important;
          --color-accent-glow: rgba(229, 169, 60, 0.5) !important;
          --color-accent-light: rgba(229, 169, 60, 0.12) !important;
          --color-text-body: #FFFFFF !important;
          --color-text-main: #FFFFFF !important;
          --color-text-muted: #E5A93C !important;
          --color-white: #FFFFFF !important;
          --color-gray-border: rgba(229, 169, 60, 0.18) !important;
        }
        
        /* 100x cooler KNY adjustments */
        body.theme-kny {
          background-image: radial-gradient(circle at 50% 30%, #002e11 0%, #000b03 100%) !important;
        }
        
        body.theme-kny .main-header {
          background: rgba(0, 31, 11, 0.95) !important;
          border-bottom: 1px solid rgba(229, 169, 60, 0.25) !important;
        }

        body.theme-kny .nav-link,
        body.theme-kny .nav-link[data-color] {
          background: rgba(229, 169, 60, 0.03) !important;
          border: 1px solid rgba(229, 169, 60, 0.1) !important;
          color: #9CE0B5 !important;
          text-shadow: none !important;
          box-shadow: none !important;
        }

        body.theme-kny .nav-link.active,
        body.theme-kny .nav-link:hover,
        body.theme-kny .nav-link[data-color].active,
        body.theme-kny .nav-link[data-color]:hover {
          background: rgba(229, 169, 60, 0.15) !important;
          border-color: #E5A93C !important;
          color: #E5A93C !important;
          box-shadow: 0 0 15px rgba(229, 169, 60, 0.3) !important;
          text-shadow: 0 0 8px rgba(229, 169, 60, 0.45) !important;
        }

        body.theme-kny .btn-primary {
          background: linear-gradient(135deg, #E5A93C 0%, #C68E2F 100%) !important;
          color: #001A09 !important;
          font-weight: 900 !important;
          box-shadow: 0 4px 20px rgba(229, 169, 60, 0.45) !important;
        }

        body.theme-kny .shimmer-gold {
          background: linear-gradient(135deg, #FFF 0%, #E5A93C 50%, #C68E2F 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* 100x Cooler Black See-Through Glass text card boxes */
        body.theme-kny .philosophy-text,
        body.theme-kny .color-details-card,
        body.theme-kny .dealers-list-panel,
        body.theme-kny .consultation-info,
        body.theme-kny .about-text-block,
        body.theme-kny .project-card-body,
        body.theme-kny .product-modal-container,
        body.theme-kny .counters-section,
        body.theme-kny .catalog-grid .product-mode {
          background: rgba(0, 0, 0, 0.78) !important;
          backdrop-filter: blur(25px) !important;
          -webkit-backdrop-filter: blur(25px) !important;
          padding: 25px !important;
          border-radius: 16px !important;
          border: 1px solid rgba(229, 169, 60, 0.3) !important;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.6) !important;
          color: #ffffff !important;
        }

        body.theme-kny .philosophy-text h2,
        body.theme-kny .philosophy-text h3,
        body.theme-kny .color-details-card h4,
        body.theme-kny .dealers-list-panel h3,
        body.theme-kny .consultation-info h2,
        body.theme-kny .about-text-block h2,
        body.theme-kny .product-modal-container h2,
        body.theme-kny .counters-section .counter-number {
          color: #E5A93C !important;
          text-shadow: 0 0 6px rgba(229, 169, 60, 0.3) !important;
        }

        body.theme-kny .philosophy-text p,
        body.theme-kny .color-details-card p,
        body.theme-kny .consultation-info p,
        body.theme-kny .about-text-block p,
        body.theme-kny .product-modal-container p,
        body.theme-kny .project-card-body h4 {
          color: #ffffff !important;
        }

        body.theme-kny .section-subtitle,
        body.theme-kny .panel-desc,
        body.theme-kny .form-group input,
        body.theme-kny .form-group textarea,
        body.theme-kny .form-group label {
          color: #ffffff !important;
        }

        @keyframes starSway {
          0% { transform: scale(1) rotate(-8deg); }
          100% { transform: scale(1.05) rotate(8deg); }
        }
        
        .kny-star-left, .kny-star-right {
          position: fixed;
          top: 0;
          z-index: 10000;
          width: 80px;
          height: 160px;
          pointer-events: none;
          transform-origin: top center;
          animation: starSway 4s ease-in-out infinite alternate;
          filter: drop-shadow(0 5px 20px rgba(229, 169, 60, 0.5));
        }
        
        .kny-star-left { left: 45px; }
        .kny-star-right { right: 45px; }

        /* KNY greeting banner styling */
        .festive-greeting-banner {
          position: fixed;
          top: -120px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10005;
          max-width: 620px;
          width: calc(100% - 40px);
          background: rgba(0, 31, 11, 0.95);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border: 1px solid #E5A93C;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.6), 0 0 25px rgba(229, 169, 60, 0.25);
          border-radius: 50px;
          padding: 16px 30px;
          transition: top 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .festive-greeting-banner.show {
          top: 90px;
        }
        
        .festive-banner-content {
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
        }
        
        .festive-icon {
          font-size: 2.5rem;
          filter: drop-shadow(0 0 8px #E5A93C);
          animation: starSway 2.5s ease-in-out infinite alternate;
        }
        
        .festive-text-block h3 {
          font-family: var(--font-headings);
          font-size: 1.05rem;
          font-weight: 900;
          color: #ffffff;
          margin-bottom: 4px;
          letter-spacing: 0.05em;
        }
        
        .festive-text-block p {
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: #EAF7EE;
          margin: 0;
          line-height: 1.45;
        }
        
        .festive-close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.4);
          font-size: 1.8rem;
          cursor: pointer;
          position: absolute;
          right: -10px;
          top: 50%;
          transform: translateY(-50%);
          transition: color 0.2s;
        }
        
        .festive-close-btn:hover {
          color: #E5A93C;
        }

        .kny-rumduol {
          position: fixed;
          pointer-events: none;
          z-index: 9999;
          animation: driftRumduol 9.5s linear infinite;
        }

        @keyframes driftRumduol {
          0% { transform: translateY(-50px) rotate(0deg) scale(0.6); opacity: 0; }
          10% { opacity: 0.95; }
          100% { transform: translateY(105vh) translateX(var(--drift-x)) rotate(720deg) scale(1.1); opacity: 0; }
        }
      `;
      document.head.appendChild(styleEl);
      injectKnyStars();
      startConfettiRumduol();
      injectGreetingBanner('kny');
    } else if (theme === 'water') {
      document.body.classList.add('theme-water');
      styleEl.textContent = `
        :root {
          --color-dark: #020c1b !important;
          --color-bg-main: #0a192f !important;
          --color-card-bg: rgba(0, 0, 0, 0.78) !important;
          --color-card-border: rgba(0, 242, 254, 0.25) !important;
          --color-accent: #00f2fe !important;
          --color-accent-hover: #4facfe !important;
          --color-accent-glow: rgba(0, 242, 254, 0.5) !important;
          --color-accent-light: rgba(0, 242, 254, 0.12) !important;
          --color-text-body: #FFFFFF !important;
          --color-text-main: #FFFFFF !important;
          --color-text-muted: #00f2fe !important;
          --color-white: #FFFFFF !important;
          --color-gray-border: rgba(0, 242, 254, 0.15) !important;
        }
        
        body.theme-water {
          background-image: radial-gradient(circle at 50% 30%, #112240 0%, #020c1b 100%) !important;
        }
        
        body.theme-water .main-header {
          background: rgba(10, 25, 47, 0.95) !important;
          border-bottom: 1px solid rgba(0, 242, 254, 0.25) !important;
        }

        body.theme-water .nav-link,
        body.theme-water .nav-link[data-color] {
          background: rgba(0, 242, 254, 0.03) !important;
          border: 1px solid rgba(0, 242, 254, 0.08) !important;
          color: #8892b0 !important;
          text-shadow: none !important;
          box-shadow: none !important;
        }

        body.theme-water .nav-link.active,
        body.theme-water .nav-link:hover,
        body.theme-water .nav-link[data-color].active,
        body.theme-water .nav-link[data-color]:hover {
          background: rgba(0, 242, 254, 0.12) !important;
          border-color: #00f2fe !important;
          color: #00f2fe !important;
          box-shadow: 0 0 15px rgba(0, 242, 254, 0.25) !important;
          text-shadow: 0 0 8px rgba(0, 242, 254, 0.45) !important;
        }

        body.theme-water .btn-primary {
          background: linear-gradient(135deg, #00f2fe 0%, #4facfe 100%) !important;
          color: #020c1b !important;
          font-weight: 900 !important;
          box-shadow: 0 4px 20px rgba(0, 242, 254, 0.4) !important;
        }

        body.theme-water .shimmer-gold {
          background: linear-gradient(135deg, #FFF 0%, #00f2fe 50%, #4facfe 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* 100x Cooler Black See-Through Glass text card boxes */
        body.theme-water .philosophy-text,
        body.theme-water .color-details-card,
        body.theme-water .dealers-list-panel,
        body.theme-water .consultation-info,
        body.theme-water .about-text-block,
        body.theme-water .project-card-body,
        body.theme-water .product-modal-container,
        body.theme-water .counters-section,
        body.theme-water .catalog-grid .product-mode {
          background: rgba(0, 0, 0, 0.78) !important;
          backdrop-filter: blur(25px) !important;
          -webkit-backdrop-filter: blur(25px) !important;
          padding: 25px !important;
          border-radius: 16px !important;
          border: 1px solid rgba(0, 242, 254, 0.25) !important;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.6) !important;
          color: #ffffff !important;
        }

        body.theme-water .philosophy-text h2,
        body.theme-water .philosophy-text h3,
        body.theme-water .color-details-card h4,
        body.theme-water .dealers-list-panel h3,
        body.theme-water .consultation-info h2,
        body.theme-water .about-text-block h2,
        body.theme-water .product-modal-container h2,
        body.theme-water .counters-section .counter-number {
          color: #00f2fe !important;
          text-shadow: 0 0 6px rgba(0, 242, 254, 0.3) !important;
        }

        body.theme-water .philosophy-text p,
        body.theme-water .color-details-card p,
        body.theme-water .consultation-info p,
        body.theme-water .about-text-block p,
        body.theme-water .product-modal-container p,
        body.theme-water .project-card-body h4 {
          color: #ffffff !important;
        }

        body.theme-water .section-subtitle,
        body.theme-water .panel-desc,
        body.theme-water .form-group input,
        body.theme-water .form-group textarea,
        body.theme-water .form-group label {
          color: #ffffff !important;
        }

        .water-wave-container {
          position: fixed;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 110px;
          pointer-events: none;
          z-index: 9998;
          overflow: hidden;
        }
        
        .wave {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 200%;
          height: 100%;
          background-repeat: repeat-x;
          transform: translate3d(0, 0, 0);
        }
        
        .dragon-boat {
          position: fixed;
          bottom: 40px;
          left: -240px;
          width: 200px;
          height: 60px;
          z-index: 9999;
          pointer-events: none;
          transform-origin: center bottom;
          animation: raceAcross 24s linear infinite, bobBoat 1.3s ease-in-out infinite alternate;
        }

        @keyframes raceAcross {
          0% { left: -240px; }
          100% { left: 105vw; }
        }

        @keyframes bobBoat {
          0% { transform: translateY(0px) rotate(-3deg); }
          50% { transform: translateY(-5px) rotate(1deg); }
          100% { transform: translateY(3px) rotate(-1deg); }
        }

        .festive-greeting-banner {
          position: fixed;
          top: -120px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10005;
          max-width: 620px;
          width: calc(100% - 40px);
          background: rgba(2, 12, 27, 0.95);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border: 1px solid #00f2fe;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.6), 0 0 25px rgba(0, 242, 254, 0.25);
          border-radius: 50px;
          padding: 16px 30px;
          transition: top 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .festive-greeting-banner.show {
          top: 90px;
        }
        
        .festive-banner-content {
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
        }
        
        .festive-icon {
          font-size: 2.5rem;
          filter: drop-shadow(0 0 8px #00f2fe);
          animation: bobBoat 2.5s ease-in-out infinite alternate;
        }
        
        .festive-text-block h3 {
          font-family: var(--font-headings);
          font-size: 1.05rem;
          font-weight: 900;
          color: #ffffff;
          margin-bottom: 4px;
          letter-spacing: 0.05em;
        }
        
        .festive-text-block p {
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: #ccd6f6;
          margin: 0;
          line-height: 1.45;
        }
        
        .festive-close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.4);
          font-size: 1.8rem;
          cursor: pointer;
          position: absolute;
          right: -10px;
          top: 50%;
          transform: translateY(-50%);
          transition: color 0.2s;
        }
        
        .festive-close-btn:hover {
          color: #00f2fe;
        }

        .water-drop {
          position: fixed;
          bottom: 50px;
          pointer-events: none;
          z-index: 9999;
          animation: floatUp 7.5s linear infinite;
        }

        @keyframes floatUp {
          0% { transform: translateY(50px) rotate(0deg) scale(0.6); opacity: 0; }
          12% { opacity: 0.85; }
          100% { transform: translateY(-105vh) translateX(var(--drift-x)) rotate(180deg) scale(1.1); opacity: 0; }
        }
      `;
      document.head.appendChild(styleEl);
      injectWaterWaves();
      injectDragonBoat();
      startConfettiWater();
      injectGreetingBanner('water');
    }
  }

  function injectCnyLanterns() {
    const left = document.createElement('div');
    left.className = 'cny-lantern-left festive-decor-element';
    left.innerHTML = `
      <svg viewBox="0 0 100 200" style="width:100%; height:100%;">
        <line x1="50" y1="0" x2="50" y2="40" stroke="#FFD700" stroke-width="2" />
        <ellipse cx="50" cy="85" rx="35" ry="42" fill="#E60000" stroke="#FFD700" stroke-width="3" />
        <line x1="50" y1="127" x2="50" y2="160" stroke="#FFD700" stroke-width="3" />
        <!-- Luxury Tassel string & fringe -->
        <line x1="45" y1="160" x2="45" y2="192" stroke="#E60000" stroke-width="2.5" />
        <line x1="50" y1="160" x2="50" y2="198" stroke="#FFD700" stroke-width="2.5" />
        <line x1="55" y1="160" x2="55" y2="192" stroke="#E60000" stroke-width="2.5" />
        <!-- Golden Caps -->
        <rect x="35" y="43" width="30" height="9" rx="2" fill="#FFD700" />
        <rect x="35" y="118" width="30" height="9" rx="2" fill="#FFD700" />
        <text x="50" y="91" fill="#FFD700" font-family="'Outfit'" font-weight="900" font-size="22" text-anchor="middle" dominant-baseline="middle">吉</text>
      </svg>
    `;
    
    const right = document.createElement('div');
    right.className = 'cny-lantern-right festive-decor-element';
    right.innerHTML = `
      <svg viewBox="0 0 100 200" style="width:100%; height:100%;">
        <line x1="50" y1="0" x2="50" y2="40" stroke="#FFD700" stroke-width="2" />
        <ellipse cx="50" cy="85" rx="35" ry="42" fill="#E60000" stroke="#FFD700" stroke-width="3" />
        <line x1="50" y1="127" x2="50" y2="160" stroke="#FFD700" stroke-width="3" />
        <line x1="45" y1="160" x2="45" y2="192" stroke="#E60000" stroke-width="2.5" />
        <line x1="50" y1="160" x2="50" y2="198" stroke="#FFD700" stroke-width="2.5" />
        <line x1="55" y1="160" x2="55" y2="192" stroke="#E60000" stroke-width="2.5" />
        <rect x="35" y="43" width="30" height="9" rx="2" fill="#FFD700" />
        <rect x="35" y="118" width="30" height="9" rx="2" fill="#FFD700" />
        <text x="50" y="91" fill="#FFD700" font-family="'Outfit'" font-weight="900" font-size="22" text-anchor="middle" dominant-baseline="middle">祥</text>
      </svg>
    `;
    document.body.appendChild(left);
    document.body.appendChild(right);
  }

  function injectKnyStars() {
    const left = document.createElement('div');
    left.className = 'kny-star-left festive-decor-element';
    left.innerHTML = `
      <svg viewBox="0 0 120 220" style="width:100%; height:100%;">
        <!-- Hanging cord -->
        <line x1="60" y1="0" x2="60" y2="40" stroke="#E5A93C" stroke-width="2" />
        <!-- Five-pointed star body -->
        <polygon points="60,35 77,75 118,75 84,100 97,140 60,115 23,140 36,100 2,75 43,75" fill="#E5A93C" stroke="#ffffff" stroke-width="2.5" />
        <circle cx="60" cy="85" r="16" fill="#D20000" />
        <!-- Swinging tassels from star endpoints -->
        <line x1="60" y1="135" x2="60" y2="185" stroke="#E5A93C" stroke-width="2" />
        <line x1="28" y1="135" x2="20" y2="175" stroke="#D20000" stroke-width="2" />
        <line x1="92" y1="135" x2="100" y2="175" stroke="#D20000" stroke-width="2" />
        <!-- Star center logo/motifs -->
        <circle cx="60" cy="85" r="8" fill="#FFD700" />
      </svg>
    `;
    
    const right = document.createElement('div');
    right.className = 'kny-star-right festive-decor-element';
    right.innerHTML = `
      <svg viewBox="0 0 120 220" style="width:100%; height:100%;">
        <line x1="60" y1="0" x2="60" y2="40" stroke="#E5A93C" stroke-width="2" />
        <polygon points="60,35 77,75 118,75 84,100 97,140 60,115 23,140 36,100 2,75 43,75" fill="#E5A93C" stroke="#ffffff" stroke-width="2.5" />
        <circle cx="60" cy="85" r="16" fill="#D20000" />
        <line x1="60" y1="135" x2="60" y2="185" stroke="#E5A93C" stroke-width="2" />
        <line x1="28" y1="135" x2="20" y2="175" stroke="#D20000" stroke-width="2" />
        <line x1="92" y1="135" x2="100" y2="175" stroke="#D20000" stroke-width="2" />
        <circle cx="60" cy="85" r="8" fill="#FFD700" />
      </svg>
    `;
    document.body.appendChild(left);
    document.body.appendChild(right);
  }

  function injectWaterWaves() {
    const container = document.createElement('div');
    container.className = 'water-wave-container festive-decor-element';
    container.innerHTML = `
      <!-- Wave Layer 1 (Darker Blue) -->
      <svg class="wave" style="bottom: 0; height: 75px; fill: #002d62; opacity: 0.85; animation: slideWave1 12s linear infinite;" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d="M0,50 Q250,15 500,50 T1000,50 L1000,100 L0,100 Z" />
      </svg>
      <!-- Wave Layer 2 (Glowing Cyan) -->
      <svg class="wave" style="bottom: 0; height: 50px; fill: #00f2fe; opacity: 0.35; animation: slideWave2 8s linear infinite alternate;" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d="M0,50 Q250,85 500,50 T1000,50 L1000,100 L0,100 Z" />
      </svg>
      <!-- Wave Layer 3 (Medium Azure) -->
      <svg class="wave" style="bottom: 0; height: 62px; fill: #0077b6; opacity: 0.65; animation: slideWave3 16s linear infinite;" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d="M0,50 Q250,25 500,50 T1000,50 L1000,100 L0,100 Z" />
      </svg>
    `;
    document.body.appendChild(container);

    const style = document.createElement('style');
    style.id = 'wave-slide-animations';
    style.className = 'festive-decor-element';
    style.textContent = `
      @keyframes slideWave1 {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      @keyframes slideWave2 {
        0% { transform: translateX(-50%); }
        100% { transform: translateX(0); }
      }
      @keyframes slideWave3 {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
    `;
    document.head.appendChild(style);
  }

  function injectDragonBoat() {
    const boat = document.createElement('div');
    boat.className = 'dragon-boat festive-decor-element';
    boat.innerHTML = `
      <svg viewBox="0 0 200 60" style="width:100%; height:100%; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));">
        <path d="M10,25 Q100,55 190,25 C170,40 130,45 100,45 C70,45 30,40 10,25 Z" fill="#92400e" stroke="#E5A93C" stroke-width="1.5" />
        <path d="M190,25 Q206,8 196,4 C190,-1 185,15 180,22 Z" fill="#E5A93C" stroke="#fff" stroke-width="0.8" />
        <circle cx="193" cy="8" r="1.5" fill="#ff0000" />
        <path d="M10,25 Q-6,8 4,4 C10,-1 15,15 20,22 Z" fill="#E5A93C" stroke="#fff" stroke-width="0.8" />
        <circle cx="45" cy="22" r="3.5" fill="#ffffff" />
        <polygon points="41,18 45,9 49,18" fill="#FFD700" />
        <circle cx="65" cy="22" r="3.5" fill="#ffffff" />
        <polygon points="61,18 65,9 69,18" fill="#FFD700" />
        <circle cx="85" cy="22" r="3.5" fill="#ffffff" />
        <polygon points="81,18 85,9 89,18" fill="#FFD700" />
        <circle cx="105" cy="22" r="3.5" fill="#ffffff" />
        <polygon points="101,18 105,9 109,18" fill="#FFD700" />
        <circle cx="125" cy="22" r="3.5" fill="#ffffff" />
        <polygon points="121,18 125,9 129,18" fill="#FFD700" />
        <circle cx="145" cy="22" r="3.5" fill="#ffffff" />
        <polygon points="141,18 145,9 149,18" fill="#FFD700" />
        <line x1="45" y1="26" x2="35" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="65" y1="26" x2="55" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="85" y1="26" x2="75" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="105" y1="26" x2="95" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="125" y1="26" x2="115" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="145" y1="26" x2="135" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    `;
    document.body.appendChild(boat);
  }

  function injectGreetingBanner(theme) {
    const banner = document.createElement('div');
    banner.className = 'festive-greeting-banner festive-decor-element';
    
    const lang = localStorage.getItem('luxuryLang') || 'en';

    if (theme === 'cny') {
      banner.innerHTML = `
        <div class="festive-banner-content">
          <span class="festive-icon">🏮</span>
          <div class="festive-text-block">
            <h3>${lang === 'kh' ? 'សួស្តីឆ្នាំថ្មីប្រពៃណីចិន! • 恭贺新禧' : 'HAPPY CHINESE NEW YEAR! • 恭贺新禧'}</h3>
            <p>${lang === 'kh' 
              ? 'សូមជូនពរលោកអ្នកទទួលបាននូវសុភមង្គល វិបុលសុខ និងលាភសក្ការៈគ្រប់ៗគ្នា! 吉祥如意!' 
              : 'Wishing you a glorious year of wealth, prosperity, and exquisite architectural colors. 吉祥如意!'}</p>
          </div>
          <button class="festive-close-btn">&times;</button>
        </div>
      `;
    } else {
      banner.innerHTML = `
        <div class="festive-banner-content">
          <span class="festive-icon">🌟</span>
          <div class="festive-text-block">
            <h3>${lang === 'kh' ? 'សួស្តីឆ្នាំថ្មីប្រពៃណីជាតិខ្មែរ!' : 'HAPPY KHMER NEW YEAR!'}</h3>
            <p>${lang === 'kh' 
              ? 'សូមជូនពរឆ្នាំថ្មី ទទួលបានសិរីសួស្តី ជ័យមង្គល វិបុលសុខ និងសម្រេចបានជោគជ័យគ្រប់ការងារ!' 
              : 'Wishing you abundant peace, health, and shimmering success in this beautiful Solar cycle.'}</p>
          </div>
          <button class="festive-close-btn">&times;</button>
        </div>
      `;
    }

    document.body.appendChild(banner);

    // Slide down transition
    setTimeout(() => {
      banner.classList.add('show');
    }, 1500);

    // Close listener
    const closeBtn = banner.querySelector('.festive-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 800);
      });
    }
  }

  let blossomInterval = null;
  function startConfettiBlossom() {
    if (blossomInterval) clearInterval(blossomInterval);
    blossomInterval = setInterval(() => {
      if (!document.body.classList.contains('theme-cny')) {
        clearInterval(blossomInterval);
        return;
      }
      
      const blossom = document.createElement('div');
      blossom.className = 'cny-blossom festive-decor-element';
      
      // Random coordinates & drift angles
      blossom.style.left = Math.random() * window.innerWidth + 'px';
      const size = 12 + Math.random() * 16;
      blossom.style.width = size + 'px';
      blossom.style.height = size + 'px';
      
      const drift = -150 + Math.random() * 300 + 'px';
      blossom.style.setProperty('--drift-x', drift);
      blossom.style.animationDuration = 5.5 + Math.random() * 5 + 's';

      // 5-petal programmatical flower rendering inside cherry blossoms!
      blossom.innerHTML = `
        <svg viewBox="0 0 100 100" style="width:100%; height:100%; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));">
          <path d="M50,50 C40,25 25,25 25,40 C25,55 40,55 50,50 Z" fill="#ff4d94" />
          <path d="M50,50 C75,40 75,25 60,25 C45,25 45,40 50,50 Z" fill="#ff1a75" />
          <path d="M50,50 C60,75 75,75 75,60 C75,45 60,45 50,50 Z" fill="#ff4d94" />
          <path d="M50,50 C40,75 25,75 25,60 C25,45 40,45 50,50 Z" fill="#ff0066" />
          <path d="M50,50 C25,60 25,75 40,75 C55,75 55,60 50,50 Z" fill="#ff80b3" />
          <circle cx="50" cy="50" r="8" fill="#FFD700" />
        </svg>
      `;

      document.body.appendChild(blossom);
      setTimeout(() => blossom.remove(), 11000);
    }, 450);
  }

  let rumduolInterval = null;
  function startConfettiRumduol() {
    if (rumduolInterval) clearInterval(rumduolInterval);
    rumduolInterval = setInterval(() => {
      if (!document.body.classList.contains('theme-kny')) {
        clearInterval(rumduolInterval);
        return;
      }
      
      const flower = document.createElement('div');
      flower.className = 'kny-rumduol festive-decor-element';
      
      flower.style.left = Math.random() * window.innerWidth + 'px';
      const size = 18 + Math.random() * 18;
      flower.style.width = size + 'px';
      flower.style.height = size + 'px';
      
      const drift = -160 + Math.random() * 320 + 'px';
      flower.style.setProperty('--drift-x', drift);
      flower.style.animationDuration = 6.5 + Math.random() * 6 + 's';

      // 100% genuine Rumduol Cambodian Flower vector
      flower.innerHTML = `
        <svg viewBox="0 0 100 100" style="width:100%; height:100%; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.12));">
          <!-- 3 large outer curved petals (Cambodian golden ochre) -->
          <path d="M50,50 C10,25 15,50 20,68 C35,62 45,55 50,50 Z" fill="#E5A93C" />
          <path d="M50,50 C90,25 85,45 80,68 C65,62 55,55 50,50 Z" fill="#E5A93C" />
          <path d="M50,50 C50,88 35,98 50,98 C65,98 50,88 50,50 Z" fill="#D29028" />
          <!-- 3 small inner petals (pale yellow) -->
          <circle cx="50" cy="40" r="9" fill="#f5d687" />
          <circle cx="43" cy="54" r="9" fill="#e8c25e" />
          <circle cx="57" cy="54" r="9" fill="#e8c25e" />
          <!-- Golden cluster center pollen -->
          <circle cx="50" cy="50" r="7" fill="#FFD700" />
        </svg>
      `;

      document.body.appendChild(flower);
      setTimeout(() => flower.remove(), 13000);
    }, 550);
  }

  let waterInterval = null;
  function startConfettiWater() {
    if (waterInterval) clearInterval(waterInterval);
    waterInterval = setInterval(() => {
      if (!document.body.classList.contains('theme-water')) {
        clearInterval(waterInterval);
        return;
      }
      
      const drop = document.createElement('div');
      drop.className = 'water-drop festive-decor-element';
      
      drop.style.left = Math.random() * window.innerWidth + 'px';
      const size = 8 + Math.random() * 12;
      drop.style.width = size + 'px';
      drop.style.height = size + 'px';
      
      const drift = -100 + Math.random() * 200 + 'px';
      drop.style.setProperty('--drift-x', drift);
      drop.style.animationDuration = 5.5 + Math.random() * 5 + 's';

      drop.innerHTML = `
        <svg viewBox="0 0 100 100" style="width:100%; height:100%; filter: drop-shadow(0 0 6px rgba(0,242,254,0.45));">
          <circle cx="50" cy="50" r="38" fill="none" stroke="#00f2fe" stroke-width="5" opacity="0.75" />
          <circle cx="34" cy="34" r="9" fill="#ffffff" opacity="0.65" />
        </svg>
      `;

      document.body.appendChild(drop);
      setTimeout(() => drop.remove(), 10500);
    }, 450);
  }

  // 11. Digital Color Book Carousel Slider
  function initColorBookCarousel() {
    const slidesContainer = document.getElementById('colorBookSlides');
    if (!slidesContainer) return; // Only runs on pages that contain colorBookSlides (home page)

    const totalBookSlides = 29;
    let currentBookSlide = 0;

    // Generate 29 slides
    slidesContainer.innerHTML = '';
    for (let i = 1; i <= totalBookSlides; i++) {
      const slideNum = i < 10 ? `0${i}` : `${i}`;
      const slide = document.createElement('div');
      slide.className = `color-book-slide ${i === 1 ? 'active' : ''}`;
      slide.innerHTML = `
        <img src="https://luxury-paint.com/wp-content/uploads/2020/12/Digital-Color-${slideNum}.png" alt="Color Book Page ${slideNum}" loading="lazy" onerror="this.src='assets/paint_texture.jpg';">
      `;
      slidesContainer.appendChild(slide);
    }

    function updateCarouselView() {
      const offset = -currentBookSlide * 100;
      slidesContainer.style.transform = `translateX(${offset}%)`;

      // Toggle active class
      const slides = slidesContainer.querySelectorAll('.color-book-slide');
      slides.forEach((slide, idx) => {
        if (idx === currentBookSlide) {
          slide.classList.add('active');
        } else {
          slide.classList.remove('active');
        }
      });

      // Update page counter
      const counter = document.getElementById('bookSlideCounter');
      if (counter) {
        const lang = localStorage.getItem('luxuryLang') || 'en';
        counter.textContent = lang === 'kh'
          ? `ទំព័រទី ${currentBookSlide + 1} នៃ ${totalBookSlides}`
          : `Page ${currentBookSlide + 1} of ${totalBookSlides}`;
      }
    }

    const btnBookPrev = document.getElementById('btnBookPrev');
    const btnBookNext = document.getElementById('btnBookNext');

    if (btnBookPrev && btnBookNext) {
      btnBookPrev.addEventListener('click', () => {
        currentBookSlide = (currentBookSlide - 1 + totalBookSlides) % totalBookSlides;
        updateCarouselView();
      });

      btnBookNext.addEventListener('click', () => {
        currentBookSlide = (currentBookSlide + 1) % totalBookSlides;
        updateCarouselView();
      });
    }

    // Listen to Language Switches (from option clicks)
    document.querySelectorAll('.lang-option').forEach(opt => {
      opt.addEventListener('click', () => {
        setTimeout(updateCarouselView, 120);
      });
    });

    updateCarouselView();
  }

  // Initialize on load
  initFestiveThemes();
  initColorBookCarousel();

  // Load database arrays on startup
  fetchColors();
  fetchDealers();
  fetchProducts();
});
