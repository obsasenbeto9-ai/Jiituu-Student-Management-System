/* JIITUU language support: English (default), Afaan Oromoo (om), Amharic (am).
   How it works: the app is written in English. This file holds a table of English text -> Afaan Oromoo / Amharic.
   Every piece of text the app puts on the screen (pages, buttons, placeholders, alerts, toasts, server messages)
   is translated automatically. Anything not in the table stays in English, so nothing breaks.
   To fix or add a translation: add or edit a row in ROWS below: [ 'English', 'Afaan Oromoo', 'አማርኛ' ].
   Rows with {0}, {1} are patterns for sentences that contain a name or number. {0:w} = one word only. */
(function () {
const ROWS = [
// ---------- Header, landing page, login ----------
['Sign in', 'Seeni', 'ግባ'],
['Sign out', "Ba'i", 'ውጣ'],
['Switch light/dark', 'Ifa/Dukkana jijjiiri', 'ብሩህ/ጨለማ ቀይር'],
['Language', 'Afaan', 'ቋንቋ'],
['JIITUU — Student Management & Digital Services', 'JIITUU — Bulchiinsa Barattootaa fi Tajaajila Dijitaalaa', 'JIITUU — የተማሪዎች አስተዳደርና ዲጂታል አገልግሎቶች'],
['One platform. Many services. Better education.', "Waltajjii tokko. Tajaajila danuu. Barnoota caalaa gaarii.", 'አንድ መድረክ። ብዙ አገልግሎቶች። የተሻለ ትምህርት።'],
['JIITUU brings registration, digital ID, marks, attendance, permissions, fees and a digital library together for every school from KG to Grade 12.', "JIITUU galmee, eenyummaa dijitaalaa, qabxii, argama, hayyama, kaffaltii fi mana kitaabaa dijitaalaa mana barnootaa hundaaf, KG irraa hanga Kutaa 12tti, bakka tokkotti walitti fida.", 'JIITUU ምዝገባን፣ ዲጂታል መታወቂያን፣ ውጤትን፣ መገኘትን፣ ፈቃድን፣ ክፍያን እና ዲጂታል ቤተ-መጻሕፍትን ከኬጂ እስከ 12ኛ ክፍል ላሉ ትምህርት ቤቶች ሁሉ በአንድ ላይ ያቀርባል።'],
['Open your dashboard', 'Daashboordii keessan bani', 'ዳሽቦርድዎን ይክፈቱ'],
['Student ID', 'Eenyummaa Barataa', 'የተማሪ መታወቂያ'],
['Scan to verify', 'Mirkaneessuuf iskaan godhaa', 'ለማረጋገጥ ስካን ያድርጉ'],
['signed token, no personal data', "mallattoo mirkanaa'e, odeeffannoon dhuunfaa hin jiru", 'የተፈረመ ቶክን፣ የግል መረጃ የለውም'],
['Digital ID with QR', 'Eenyummaa Dijitaalaa QR waliin', 'ዲጂታል መታወቂያ ከQR ጋር'],
['Printable student cards verified by a signed token.', "Kaardiin barataa maxxanfamuu danda'u, mallattoodhaan mirkanaa'e.", 'በተፈረመ ቶክን የሚረጋገጥ ሊታተም የሚችል የተማሪ ካርድ።'],
['Marks & ranking', 'Qabxii fi sadarkaa', 'ውጤትና ደረጃ'],
['Automatic averages, ranks and report cards.', 'Giddugaleessa, sadarkaa fi kaardii qabxii of-eeggannoodhaan.', 'ራስ-ሰር አማካይ፣ ደረጃና የውጤት ካርድ።'],
['Attendance & timetable', 'Argama fi sagantaa', 'መገኘትና የትምህርት መርሐ ግብር'],
['Daily attendance with parent alerts.', 'Argama guyyaa guyyaan beeksisa maatiif.', 'ዕለታዊ መገኘት ከወላጅ ማሳወቂያ ጋር።'],
['Apply online, track from Pending to Approved.', "Toora interneetiin iyyadhaa, eegaa jiruu hanga mirkanaa'utti hordofaa.", 'በመስመር ላይ ያመልክቱ፣ ከመጠባበቅ እስከ መጽደቅ ይከታተሉ።'],
['Books and past papers managed by librarians.', 'Kitaabotaa fi qormaata duraanii hojjettoonni mana kitaabaa to’atu.', 'በቤተ-መጻሕፍት ባለሙያዎች የሚተዳደሩ መጻሕፍትና ያለፉ ፈተናዎች።'],
['Top 3 celebration', 'Kabajaa Sadii Olaanoo', 'የምርጥ 3 ሽልማት'],
['Gold, silver and bronze achievers each semester.', "Moo'attoota warqee, meetii fi bronzii seemisteriitti.", 'በየሴሚስተሩ የወርቅ፣ የብርና የነሐስ ተሸላሚዎች።'],
['Welcome back', 'Baga nagaan deebitan', 'እንኳን በደህና ተመለሱ'],
['Username or student ID', 'Maqaa fayyadamaa ykn lakkoofsa eenyummaa barataa', 'የተጠቃሚ ስም ወይም የተማሪ መታወቂያ ቁጥር'],
['Password', 'Jecha darbii', 'የይለፍ ቃል'],
['Authenticator code', 'Koodii Authenticator', 'የአረጋጋጭ ኮድ'],
['Forgot password?', 'Jecha darbii irraanfattanii?', 'የይለፍ ቃል ረስተዋል?'],
['Students: your ID number is both username and password. After approval, sign in and upload your photo to get your ID card.', "Barattoota: lakkoofsi eenyummaa keessan maqaa fayyadamaas jecha darbiis dha. Erga mirkanaa'ee booda seenaatii suuraa keessan olkaa'aa kaardii eenyummaa argadhaa.", 'ተማሪዎች፡ የመታወቂያ ቁጥራችሁ የተጠቃሚ ስምም የይለፍ ቃልም ነው። ከጸደቀ በኋላ ገብታችሁ ፎቶ በመጫን መታወቂያ ካርዳችሁን ያግኙ።'],
['Demo: {0}', 'Fakkeenya: {0}', 'ምሳሌ፡ {0}'],
['Transcript verification', 'Mirkaneessa Transkiriptii', 'የትራንስክሪፕት ማረጋገጫ'],
['Close', 'Cufi', 'ዝጋ'],
['Choose a new password', 'Jecha darbii haaraa filadhaa', 'አዲስ የይለፍ ቃል ይምረጡ'],
['New password (8+ characters)', 'Jecha darbii haaraa (arfii 8 fi isaa ol)', 'አዲስ የይለፍ ቃል (8+ ቁምፊዎች)'],
['Save password', "Jecha darbii olkaa'i", 'የይለፍ ቃል አስቀምጥ'],
['Your username', 'Maqaa fayyadamaa keessan', 'የተጠቃሚ ስምዎ'],
['Password changed. Please sign in.', 'Jechi darbii jijjiirameera. Mee seenaa.', 'የይለፍ ቃል ተቀይሯል። እባክዎ ይግቡ።'],
['Genuine', 'Dhugaa', 'ትክክለኛ'],
['Not found', 'Hin argamne', 'አልተገኘም'],
['This code was not issued by this system.', 'Koodiin kun sirna kanaan hin kenname.', 'ይህ ኮድ በዚህ ሥርዓት አልተሰጠም።'],
['Issued as incomplete.', 'Guutuu otoo hin taane kennameera.', 'ያልተሟላ ሆኖ ተሰጥቷል።'],
['Grades 7–8 transcript', 'Transkiriptii Kutaa 7–8', 'የ7–8ኛ ክፍል ትራንስክሪፕት'],
['Grades 9–12 transcript', 'Transkiriptii Kutaa 9–12', 'የ9–12ኛ ክፍል ትራንስክሪፕት'],

// ---------- Menu ----------
['Dashboard', 'Daashboordii', 'ዳሽቦርድ'],
['Students', 'Barattoota', 'ተማሪዎች'],
['My record', 'Galmee koo', 'የእኔ መዝገብ'],
['Top 3', 'Sadii Olaanoo', 'ምርጥ 3'],
['Permissions', 'Hayyama', 'ፈቃዶች'],
['Digital library', 'Mana Kitaabaa Dijitaalaa', 'ዲጂታል ቤተ-መጻሕፍት'],
['Attendance', 'Argama', 'መገኘት'],
['Fees', 'Kaffaltii', 'ክፍያዎች'],
['Timetable', 'Sagantaa Barnoota', 'የትምህርት መርሐ ግብር'],
['Report card', 'Kaardii Qabxii', 'የውጤት ካርድ'],
['Verify ID', 'Eenyummaa Mirkaneessi', 'መታወቂያ አረጋግጥ'],
['Reports', 'Gabaasawwan', 'ሪፖርቶች'],
['Settings', "Qindaa'ina", 'ቅንብሮች'],
['Transcripts', 'Transkiriptii', 'ትራንስክሪፕቶች'],
['Classes & staff', 'Kutaawwan fi Hojjettoota', 'ክፍሎችና ሠራተኞች'],
['Staff map', 'Kaartaa Hojjettootaa', 'የሠራተኞች ካርታ'],
['Mark approvals', 'Mirkaneessa Qabxii', 'የውጤት ማጽደቂያ'],
['Exam schedule', 'Sagantaa Qormaataa', 'የፈተና መርሐ ግብር'],
['Assignments', 'Ramaddii Barsiisotaa', 'የመምህራን ምደባ'],
['Backups', 'Kuusaa Eegumsaa', 'ምትኬዎች'],
['My profile', 'Profaayilii koo', 'መገለጫዬ'],
['Parents', 'Maatii', 'ወላጆች'],
['Marks entry', 'Galchaa Qabxii', 'ውጤት ማስገቢያ'],
['ID card', 'Kaardii Eenyummaa', 'መታወቂያ ካርድ'],
['Documents & services', 'Sanadootaa fi Tajaajila', 'ሰነዶችና አገልግሎቶች'],
['Notifications', 'Beeksisaalee', 'ማሳወቂያዎች'],
['Schools', 'Manneen Barnootaa', 'ትምህርት ቤቶች'],
['Accounts', 'Herregoota', 'መለያዎች'],
['Audit log', 'Galmee Hordoffii', 'የኦዲት መዝገብ'],

// ---------- Roles, statuses, common words ----------
['admin', 'bulchaa', 'አስተዳዳሪ'], ['superadmin', "bulchaa olaanaa", 'ዋና አስተዳዳሪ'], ['teacher', 'barsiisaa', 'መምህር'],
['librarian', 'hojjetaa mana kitaabaa', 'ቤተ-መጻሕፍት ባለሙያ'], ['parent', 'maatii', 'ወላጅ'], ['student', 'barataa', 'ተማሪ'],
['Pending', 'Eegaa jira', 'በመጠባበቅ ላይ'], ['Approved', "Mirkanaa'e", 'ጸድቋል'], ['Rejected', 'Didame', 'ውድቅ ተደርጓል'],
['Additional Information Required', 'Odeeffannoon dabalataa barbaachisa', 'ተጨማሪ መረጃ ያስፈልጋል'],
['Under Review', 'Ilaalamaa jira', 'በመገምገም ላይ'], ['Verified', 'Dhugoomfame', 'ተረጋግጧል'],
['Resubmission Required', 'Deebisanii ergisiisuun barbaachisa', 'እንደገና ማስገባት ያስፈልጋል'], ['Submitted', 'Ergameera', 'ገብቷል'],
['pending', 'eegaa jira', 'በመጠባበቅ ላይ'], ['approved', "mirkanaa'eera", 'ጸድቋል'], ['rejected', 'didameera', 'ውድቅ ተደርጓል'],
['additional information required', 'odeeffannoon dabalataa barbaachisa', 'ተጨማሪ መረጃ ያስፈልጋል'],
['Active', 'Hojiirra', 'ንቁ'], ['Transferred', 'Ceesifame', 'ተዛውሯል'], ['Graduated', 'Eebbifame', 'ተመርቋል'], ['Suspended', 'Dhaabbateera', 'ታግዷል'],
['Present', 'Argameera', 'ተገኝቷል'], ['Absent', 'Hin argamne', 'ቀርቷል'], ['Late', 'Turtee', 'ዘግይቷል'], ['Excused', 'Dhiifama argateera', 'በፈቃድ'],
['Paid', 'Kaffalameera', 'ተከፍሏል'], ['Unpaid', 'Hin kaffalamne', 'አልተከፈለም'], ['Overdue', 'Yeroon darbeera', 'ጊዜው አልፏል'],
['Open', 'Banaa', 'ክፍት'], ['Locked', 'Cufaadha', 'ተቆልፏል'], ['Valid', 'Mirkanaa’aadha', 'ልክ ነው'], ['None', 'Homaa', 'ምንም'],
['On', 'Banaa', 'በርቷል'], ['Off', 'Cufaa', 'ጠፍቷል'], ['Yes', 'Eeyyee', 'አዎ'], ['No', 'Lakki', 'አይ'],
['Date', 'Guyyaa', 'ቀን'], ['Time', 'Yeroo', 'ሰዓት'], ['Name', 'Maqaa', 'ስም'], ['ID', 'Eenyummaa', 'መታወቂያ'], ['Grade', 'Kutaa', 'ክፍል'], ['Section', 'Kutaa xiqqaa', 'ምድብ'],
['Class', 'Kutaa', 'ክፍል'], ['Average', 'Giddugaleessa', 'አማካይ'], ['Status', 'Haala', 'ሁኔታ'], ['Subject', 'Gosa barnootaa', 'የትምህርት ዓይነት'], ['Subjects', 'Gosoota barnootaa', 'የትምህርት ዓይነቶች'],
['Total', 'Waliigala', 'ድምር'], ['Rank', 'Sadarkaa', 'ደረጃ'], ['Student', 'Barataa', 'ተማሪ'], ['Teacher', 'Barsiisaa', 'መምህር'], ['Term', 'Yeroo (Semisterii)', 'ወቅት'],
['Details', 'Bal’ina', 'ዝርዝር'], ['From', 'Irraa', 'ከ'], ['Type', 'Gosa', 'ዓይነት'], ['Kind', 'Gosa', 'ዓይነት'], ['Item', 'Wanta', 'ጉዳይ'], ['Role', 'Gahee', 'ሚና'], ['School', 'Mana barnootaa', 'ትምህርት ቤት'], ['Action', 'Hojii', 'ድርጊት'],
['User', 'Fayyadamaa', 'ተጠቃሚ'], ['Username', 'Maqaa fayyadamaa', 'የተጠቃሚ ስም'], ['Email', 'Imeelii', 'ኢሜይል'], ['Phone', 'Bilbila', 'ስልክ'], ['Note', 'Yaada', 'ማስታወሻ'], ['Reason', 'Sababa', 'ምክንያት'],
['Save', "Olkaa'i", 'አስቀምጥ'], ['Submit', 'Ergi', 'አስገባ'], ['Delete', 'Haqi', 'ሰርዝ'], ['Edit', 'Sirreessi', 'አስተካክል'], ['Update', 'Haaromsi', 'አዘምን'], ['Create', 'Uumi', 'ፍጠር'], ['Remove', 'Balleessi', 'አስወግድ'],
['Approve', 'Mirkaneessi', 'አጽድቅ'], ['Reject', 'Didi', 'ውድቅ አድርግ'], ['Publish', 'Maxxansi', 'አትም'], ['Unpublish', 'Maxxansuu dhaabi', 'ህትመት አንሳ'], ['Show', 'Mul’isi', 'አሳይ'], ['Print', 'Maxxansi (Priinti)', 'አትም'],
['Download PDF', 'PDF buufadhu', 'PDF አውርድ'], ['Download', 'Buufadhu', 'አውርድ'], ['Preview', 'Duraan ilaali', 'ቅድመ እይታ'], ['Restore', 'Deebisi', 'መልስ'], ['Clear', 'Haqi (Clear)', 'አጽዳ'], ['PDF', 'PDF', 'PDF'],
['Register', 'Galmeessi', 'መዝግብ'], ['Assign', 'Ramadi', 'መድብ'], ['Verify', 'Mirkaneessi', 'አረጋግጥ'], ['Lock', 'Cufi', 'ቆልፍ'], ['Unlock', 'Banuu', 'ክፈት'],
['Suspend', 'Dhaabi', 'አግድ'], ['Withdraw', 'Aangoo kaasi', 'ሥልጣን አስወግድ'], ['Saved', "Olkaa'ameera", 'ተቀምጧል'], ['Loading…', 'Fe’aa jira…', 'በመጫን ላይ…'], ['Uploading…', "Olkaa'aa jira…", 'በመጫን ላይ…'],

// ---------- Dashboard ----------
['Show all {0:w} rows', 'Sarara {0} hunda agarsiisi', 'ሁሉንም {0} ረድፎች አሳይ'],
['Hello, {0}', 'Akkam, {0}', 'ሰላም፣ {0}'],
['Signed in as {0}', 'Gahee keessan: {0}', 'እንደ {0} ገብተዋል'],
['Pending permissions', 'Hayyama eegaa jiran', 'በመጠባበቅ ላይ ያሉ ፈቃዶች'],
['Library resources', 'Qabeenya mana kitaabaa', 'የቤተ-መጻሕፍት ግብዓቶች'],
['Attendance this week', 'Argama torban kanaa', 'የዚህ ሳምንት መገኘት'],
['Protect your account', 'Herrega keessan eegaa', 'መለያዎን ይጠብቁ'],
['Two-factor authentication is required for administrators.', 'Bulchitoonni mirkaneessa sadarkaa lamaa (2FA) fayyadamuu qabu.', 'ለአስተዳዳሪዎች ባለሁለት ደረጃ ማረጋገጫ ያስፈልጋል።'],
['Turn on two-factor authentication.', 'Mirkaneessa sadarkaa lamaa banaa.', 'ባለሁለት ደረጃ ማረጋገጫን ያብሩ።'],
['Set up 2FA', "2FA qindeessi", '2FA አዋቅር'],
['Announcements', 'Labsiiwwan', 'ማስታወቂያዎች'],
['New announcement', 'Labsii haaraa', 'አዲስ ማስታወቂያ'],
['Two-factor authentication required', 'Mirkaneessi sadarkaa lamaa ni barbaachisa', 'ባለሁለት ደረጃ ማረጋገጫ ያስፈልጋል'],
['Administrators must protect their account with an authenticator app before continuing.', "Bulchitoonni itti fufuu isaanii dura appii Authenticator'n herrega isaanii eegsisuu qabu.", 'አስተዳዳሪዎች ከመቀጠላቸው በፊት መለያቸውን በአረጋጋጭ መተግበሪያ መጠበቅ አለባቸው።'],
['Scan with Google Authenticator', 'Google Authenticator\'n iskaan godhaa', 'በGoogle Authenticator ስካን ያድርጉ'],
['1. Open Google Authenticator and scan the QR code (or type the key). 2. Type the 6-digit code it shows and press', "1. Google Authenticator banaatii koodii QR iskaan godhaa (ykn furtuu galchaa). 2. Koodii lakkoofsa 6 agarsiisu galchaatii cuqaasaa:", '1. Google Authenticator ከፍተው የQR ኮዱን ስካን ያድርጉ (ወይም ቁልፉን ያስገቡ)። 2. የሚያሳየውን ባለ6 አሃዝ ኮድ ያስገቡና ይጫኑ፡'],
['Verify and continue', 'Mirkaneessiitii itti fufi', 'አረጋግጥና ቀጥል'],
['6-digit code', 'Koodii lakkoofsa 6', 'ባለ6 አሃዝ ኮድ'],
['✓ Verified. Two-factor authentication is on. Continuing…', '✓ Mirkanaa’eera. Mirkaneessi sadarkaa lamaa banaadha. Itti fufaa jira…', '✓ ተረጋግጧል። ባለሁለት ደረጃ ማረጋገጫ በርቷል። በመቀጠል ላይ…'],
['The QR code could not load. In Google Authenticator choose “Enter a setup key” and type the key below.', 'Koodiin QR hin fe’amne. Google Authenticator keessatti “Enter a setup key” filadhaatii furtuu armaan gadii galchaa.', 'የQR ኮዱ አልተጫነም። በGoogle Authenticator “Enter a setup key” ይምረጡና ከታች ያለውን ቁልፍ ያስገቡ።'],

// ---------- Photo / ID card ----------
['Your ID card', 'Kaardii eenyummaa keessan', 'የመታወቂያ ካርድዎ'],
['Upload your photo to get your ID card', "Kaardii eenyummaa argachuuf suuraa keessan olkaa'aa", 'መታወቂያ ካርድዎን ለማግኘት ፎቶዎን ይጫኑ'],
['Your photo is saved. You can download your ID card again or change the photo.', "Suuraan keessan olkaa'ameera. Kaardii eenyummaa deebisanii buufachuu ykn suuraa jijjiiruu dandeessu.", 'ፎቶዎ ተቀምጧል። መታወቂያ ካርድዎን እንደገና ማውረድ ወይም ፎቶውን መቀየር ይችላሉ።'],
['Use a clear passport-style picture of your face (JPG or PNG). Your ID card is created as a PDF right after you upload it.', "Suuraa fuula keessanii calaqqisaa paaspoortii fakkaatu (JPG ykn PNG) fayyadamaa. Kaardiin eenyummaa keessan PDFtti erga olkaa'amee booda battalumatti uumama.", 'ግልጽ የፓስፖርት ዓይነት የፊት ፎቶ (JPG ወይም PNG) ይጠቀሙ። መታወቂያ ካርድዎ ፎቶውን እንደጫኑ ወዲያውኑ በPDF ይፈጠራል።'],
['Change photo & get PDF', 'Suuraa jijjiiri, PDF argadhu', 'ፎቶ ቀይር እና PDF አግኝ'],
['Upload photo & get ID card', "Suuraa olkaa'iitii kaardii argadhu", 'ፎቶ ጫን እና መታወቂያ አግኝ'],
['Download ID card PDF', 'Kaardii eenyummaa PDF buufadhu', 'መታወቂያ ካርድ PDF አውርድ'],
['Photo saved. Your ID card PDF is ready.', "Suuraan olkaa'ameera. Kaardiin eenyummaa PDF qophaa'eera.", 'ፎቶ ተቀምጧል። የመታወቂያ ካርድ PDF ዝግጁ ነው።'],
['This file is not a picture', 'Faayilli kun suuraa miti', 'ይህ ፋይል ፎቶ አይደለም'],
['Digital ID card', 'Kaardii Eenyummaa Dijitaalaa', 'ዲጂታል መታወቂያ ካርድ'],
['Download ID card (PDF)', 'Kaardii eenyummaa (PDF) buufadhu', 'መታወቂያ ካርድ (PDF) አውርድ'],
['Reissue ID (revoke old QR)', 'Eenyummaa haaraa baasi (QR duraanii haqi)', 'መታወቂያ እንደገና ስጥ (አሮጌ QR ሰርዝ)'],
['Revoke the old QR code and issue a new ID?', 'Koodii QR duraanii haqiitii eenyummaa haaraa baasuu?', 'አሮጌውን QR ኮድ ሰርዘው አዲስ መታወቂያ ይሰጥ?'],
['New ID issued', 'Eenyummaan haaraan baafameera', 'አዲስ መታወቂያ ተሰጥቷል'],
['Verify student ID', 'Eenyummaa barataa mirkaneessi', 'የተማሪ መታወቂያ አረጋግጥ'],
['Scanned QR token, e.g. a1f93c0de2b4', 'Mallattoo QR iskaan godhame, fkn a1f93c0de2b4', 'የተቃኘ QR ቶክን፣ ምሳሌ a1f93c0de2b4'],
['Invalid or revoked', 'Sirrii miti ykn haqameera', 'ልክ ያልሆነ ወይም የተሰረዘ'],

// ---------- Family ----------
['My parents / guardians', 'Maatii / Eegdota koo', 'ወላጆቼ / አሳዳጊዎቼ'],
['No parent is linked yet. Ask your parent to sign in and link you, or tell the school office.', "Maatiin tokkollee hin hidhamne. Maatii keessan akka seenanii isin hidhan gaafadhaa, ykn waajjira mana barnootaatti himaa.", 'እስካሁን ምንም ወላጅ አልተገናኘም። ወላጅዎ እንዲገባና እንዲያገናኝዎ ይጠይቁ፣ ወይም ለትምህርት ቤቱ ጽሕፈት ቤት ይንገሩ።'],
['My children', 'Ijoollee koo', 'ልጆቼ'],
['No student is linked yet.', 'Barataan tokko iyyuu hin hidhamne.', 'እስካሁን ምንም ተማሪ አልተገናኘም።'],
['Waiting for school approval: {0}', 'Mirkaneessa mana barnootaa eegaa jira: {0}', 'የትምህርት ቤቱን ማጽደቅ በመጠበቅ ላይ፡ {0}'],
['Student ID number e.g. JT-1001', 'Lakkoofsa eenyummaa barataa, fkn JT-1001', 'የተማሪ መታወቂያ ቁጥር፣ ምሳሌ JT-1001'],
['Ask the school to link', 'Mana barnootaa akka hidhu gaafadhu', 'ትምህርት ቤቱ እንዲያገናኝ ጠይቅ'],
['The school administrator checks and approves the link.', "Bulchaan mana barnootaa hidhaa sana ilaalee mirkaneessa.", 'የትምህርት ቤቱ አስተዳዳሪ ግንኙነቱን አይቶ ያጸድቃል።'],
['Request sent to the school', 'Gaaffiin mana barnootaatti ergameera', 'ጥያቄው ወደ ትምህርት ቤቱ ተልኳል'],

// ---------- Students ----------
['Full name', 'Maqaa guutuu', 'ሙሉ ስም'],
['Grade (KG–12)', 'Kutaa (KG–12)', 'ክፍል (ኬጂ–12)'],
['Import from Excel (columns: name, grade, section):', 'Excel irraa galchi (siiqqeewwan: name, grade, section):', 'ከኤክሴል አስገባ (አምዶች፡ name, grade, section)፦'],
['New grade', 'Kutaa haaraa', 'አዲስ ክፍል'], ['New section', 'Kutaa xiqqaa haaraa', 'አዲስ ምድብ'],
['Status unchanged', 'Haalli hin jijjiiramne', 'ሁኔታ አይቀየር'], ['Active (approve)', "Hojiirra (mirkaneessi)", 'ንቁ (አጽድቅ)'], ['Pending approval', 'Mirkaneessa eegaa jira', 'ማጽደቅ በመጠባበቅ ላይ'],
['Photo', 'Suuraa', 'ፎቶ'], ['Publication consent', 'Hayyama maxxansuu', 'የህትመት ፈቃድ'],
['Given · withdraw', 'Kennameera · deebisi', 'ተሰጥቷል · አንሳ'], ['Withdrawn · give', 'Deebifameera · kenni', 'ተነስቷል · ስጥ'], ['Given', 'Kennameera', 'ተሰጥቷል'], ['Withdrawn', 'Deebifameera', 'ተነስቷል'],
['Imported {0}, skipped {1}', 'Galfameera {0}, dabarfameera {1}', 'የገቡ {0}፣ የተዘለሉ {1}'],

// ---------- Top 3 / celebrations ----------
['Top achievers · {0}', "Moo'attoota olaanoo · {0}", 'ምርጥ ተማሪዎች · {0}'],
['Student excellence', 'Ciccimoo barattootaa', 'የተማሪዎች ልህቀት'],
['All grades', 'Kutaalee hunda', 'ሁሉም ክፍሎች'], ['All sections', 'Kutaa xiqqaa hunda', 'ሁሉም ምድቦች'], ['Show Top 3', 'Sadii Olaanoo agarsiisi', 'ምርጥ 3ን አሳይ'],
['Live ranking with tie-break · only students with publication consent · students with an Incomplete (INC) are not ranked', "Sadarkaan yeroo ammaa (wal-qixxaatinsi gosa barnootaa filatameen addaan bahe) · barattoota hayyama maxxansaa qaban qofa · barattoonni Guutuu miti (INC) qaban sadarkaa hin argatan", 'ቀጥታ ደረጃ (እኩልነት በተመረጠው ትምህርት ይለያል) · የህትመት ፈቃድ ያላቸው ተማሪዎች ብቻ · ያልተሟላ (INC) ያለባቸው ተማሪዎች ደረጃ አይሰጣቸውም'],
['Certificate', 'Ragaa (Sartifikeetii)', 'የምስክር ወረቀት'], ['Celebrations', 'Kabajawwan', 'ሽልማቶች'],
['Prepare Top 3', 'Sadii Olaanoo qopheessi', 'ምርጥ 3ን አዘጋጅ'], ['Prepare Student of the Year', 'Barataa Waggaa qopheessi', 'የዓመቱን ምርጥ ተማሪ አዘጋጅ'],
['Celebration', 'Kabaja', 'ሽልማት'], ['Period', 'Yeroo', 'ጊዜ'], ['Approve & publish', "Mirkaneessiitii maxxansi", 'አጽድቅና አትም'], ['Published', 'Maxxanfameera', 'ታትሟል'], ['Award card', 'Kaardii badhaasaa', 'የሽልማት ካርድ'],
['No celebrations yet', 'Kabajni hin jiru', 'እስካሁን ሽልማት የለም'], ['Top 3 Students', 'Barattoota Sadii Olaanoo', 'ምርጥ 3 ተማሪዎች'], ['Student of the Year', 'Barataa Waggaa', 'የዓመቱ ምርጥ ተማሪ'],
['JIITUU · Certificate of Achievement', 'JIITUU · Ragaa Milkaa’ina', 'JIITUU · የስኬት የምስክር ወረቀት'],
['is recognized for outstanding performance, ranked', "bu’aa addaa argachuun beekkamtii argateera, sadarkaan", 'በላቀ ውጤት ተሸላሚ ሆኗል፤ ደረጃ'],
['1st — Gold', '1ffaa — Warqee', '1ኛ — ወርቅ'], ['2nd — Silver', '2ffaa — Meetii', '2ኛ — ብር'], ['3rd — Bronze', '3ffaa — Bronzii', '3ኛ — ነሐስ'],
['Director ____________', 'Daayirektara ____________', 'ዳይሬክተር ____________'], ['Director ____________ Date {0}', 'Daayirektara ____________ Guyyaa {0}', 'ዳይሬክተር ____________ ቀን {0}'],
['Congratulations! {0}, rank {1}', 'Baga gammaddan! {0}, sadarkaa {1}', 'እንኳን ደስ አለዎት! {0}፣ ደረጃ {1}'],
['{0}, rank {1}', '{0}, sadarkaa {1}', '{0}፣ ደረጃ {1}'],
['Rank {0:w}', 'Sadarkaa {0}', 'ደረጃ {0}'],
['Average {0:w}', 'Giddugaleessa {0}', 'አማካይ {0:w}'],
['Student of the Year · {0}', 'Barataa Waggaa · {0}', 'የዓመቱ ምርጥ ተማሪ · {0}'],

// ---------- Permissions ----------
['Details', 'Bal’ina', 'ዝርዝር'], ['Attachment', 'Maxxansa', 'ተያያዥ'], ['More info', 'Odeeffannoo dabalataa', 'ተጨማሪ መረጃ'],
['Comment for the student / parent', 'Yaada barataa / maatiif', 'ለተማሪው / ለወላጅ አስተያየት'],
['Absence', 'Hin argamuu', 'መቅረት'], ['Early leave', 'Dursanii bahuu', 'ቀድሞ መውጣት'], ['Medical', 'Fayyaa', 'ሕክምና'], ['Event participation', 'Taateewwan irratti hirmaachuu', 'በዝግጅት መሳተፍ'], ['Other', 'Kan biraa', 'ሌላ'],
['Your {0} permission was {1}', 'Gaaffiin hayyama keessan ({0}) {1}', 'የ{0} ፈቃድ ጥያቄዎ {1}'],

// ---------- Library ----------
['Title', 'Mata duree', 'ርዕስ'], ['Author', 'Barreessaa', 'ደራሲ'], ['All schools', 'Manneen barnootaa hunda', 'ሁሉም ትምህርት ቤቶች'], ['Description', 'Ibsa', 'መግለጫ'], ['Cover', 'Fuula duraa', 'ሽፋን'],
['Publish now', 'Amma maxxansi', 'አሁን አትም'], ['Allow download', 'Buufachuuf hayyami', 'ማውረድ ፍቀድ'], ['Search books…', 'Kitaabota barbaadi…', 'መጻሕፍትን ፈልግ…'],
['Delete this resource?', 'Qabeenya kana haquu?', 'ይህ ግብዓት ይሰረዝ?'], ['New title', 'Mata duree haaraa', 'አዲስ ርዕስ'],
['Mathematics', 'Herregaa', 'ሒሳብ'], ['English', 'Afaan Ingiliffaa', 'እንግሊዝኛ'], ['English Language', 'Afaan Ingiliffaa', 'የእንግሊዝኛ ቋንቋ'], ['Physics', 'Fiiziksii', 'ፊዚክስ'], ['Chemistry', 'Keemistrii', 'ኬሚስትሪ'], ['Biology', 'Baayoloojii', 'ባዮሎጂ'],
['Afaan Oromoo', 'Afaan Oromoo', 'ኦሮሚኛ'], ['IT', 'Teeknoolojii Odeeffannoo (IT)', 'የመረጃ ቴክኖሎጂ (IT)'], ['Civics', 'Siiviksii', 'ሲቪክስ'], ['History', 'Seenaa', 'ታሪክ'], ['Geography', 'Joograafii', 'ጂኦግራፊ'], ['Amharic', 'Afaan Amaaraa', 'አማርኛ'],
['Computer Science', 'Saayinsii Kompiitaraa', 'ኮምፒውተር ሳይንስ'], ['Past papers', 'Qormaata duraanii', 'ያለፉ ፈተናዎች'],

// ---------- Attendance ----------
["Take today's attendance", 'Argama har’aa qabi', 'የዛሬን መገኘት ያዝ'], ['Save attendance', "Argama olkaa'i", 'መገኘት አስቀምጥ'],

// ---------- Fees ----------
['Term e.g. Semester 2', 'Yeroo, fkn Semisterii 2', 'ወቅት፣ ምሳሌ ሴሚስተር 2'], ['Amount ETB', 'Hanga Birrii (ETB)', 'መጠን በብር (ETB)'], ['Apply fee structure', 'Caasaa kaffaltii hojii irra oolchi', 'የክፍያ መዋቅር ተግብር'],
['Send overdue reminders', 'Yaadachiisa kaffaltii darbe ergi', 'ያለፈባቸውን አስታዋሾች ላክ'], ['Collected (ETB)', 'Walitti qabame (ETB)', 'የተሰበሰበ (ETB)'], ['Outstanding (ETB)', 'Hafe (ETB)', 'ያልተከፈለ (ETB)'],
['Amount', 'Hanga', 'መጠን'], ['Receipt', 'Rasiidii', 'ደረሰኝ'], ['Record payment', 'Kaffaltii galmeessi', 'ክፍያ መዝግብ'], ['JIITUU Payment Receipt', 'Rasiidii Kaffaltii JIITUU', 'የJIITUU የክፍያ ደረሰኝ'], ['Paid on', 'Guyyaa kaffalame', 'የተከፈለበት ቀን'],
['Finance officer ____________', 'Ogeessa Faayinaansii ____________', 'የፋይናንስ ኃላፊ ____________'], ['Fee added for {0} students', 'Kaffaltiin barattoota {0} f dabalameera', 'ለ{0} ተማሪዎች ክፍያ ታክሏል'], ['Reminders sent', 'Yaadachiisni ergameera', 'አስታዋሾች ተልከዋል'],
['Fee reminder: {0} {1} ETB for {2} is overdue', 'Yaadachiisa kaffaltii: {0} {1} ETB {2} f yeroon darbeera', 'የክፍያ አስታዋሽ፡ የ{2} {0} {1} ETB ክፍያ ጊዜው አልፏል'],

// ---------- Timetable ----------
['My teaching timetable', 'Sagantaa barsiisuu koo', 'የማስተምርበት መርሐ ግብር'], ['Class {0:w}', 'Kutaa {0}', 'ክፍል {0}'], ['Class e.g. 10A', 'Kutaa, fkn 10A', 'ክፍል፣ ምሳሌ 10A'], ['Teacher name', 'Maqaa barsiisaa', 'የመምህር ስም'], ['Room', 'Kutaa (Ruumii)', 'ክፍል (ሩም)'], ['Save slot', "Sagantaa olkaa'i", 'ክፍለ ጊዜ አስቀምጥ'], ['Day', 'Guyyaa', 'ቀን'],
['Monday', 'Wiixata', 'ሰኞ'], ['Tuesday', 'Kibxata', 'ማክሰኞ'], ['Wednesday', 'Roobii', 'ረቡዕ'], ['Thursday', 'Kamisa', 'ሐሙስ'], ['Friday', 'Jimaata', 'አርብ'], ['Saturday', 'Sanbata', 'ቅዳሜ'], ['Sunday', 'Dilbata', 'እሑድ'],
['Mon', 'Wix', 'ሰኞ'], ['Tue', 'Kib', 'ማክ'], ['Wed', 'Rob', 'ረቡ'], ['Thu', 'Kam', 'ሐሙ'], ['Fri', 'Jim', 'አርብ'], ['Sat', 'San', 'ቅዳ'], ['Sun', 'Dil', 'እሑ'],

// ---------- Settings ----------
['Logo', 'Mallattoo (Logo)', 'ሎጎ'], ['The logo is shown at the top of the site, on ID cards and on report cards (PNG or JPG, square works best).', 'Mallattoon (logo) fuula olii, kaardii eenyummaa fi kaardii qabxii irratti agarsiifama (PNG ykn JPG, bocni iddoo afurii caalaatti gaarii dha).', 'ሎጎው በገጹ አናት፣ በመታወቂያ ካርዶችና በውጤት ካርዶች ላይ ይታያል (PNG ወይም JPG፣ ካሬ ቢሆን ይሻላል)።'],
['Remove logo', 'Logo balleessi', 'ሎጎ አስወግድ'], ['Logo saved', "Logon olkaa'ameera", 'ሎጎ ተቀምጧል'], ['School name', 'Maqaa mana barnootaa', 'የትምህርት ቤት ስም'], ['Contact', 'Quunnamtii', 'አድራሻ'],
['Academic year', 'Waggaa barnootaa', 'የትምህርት ዘመን'], ['Semesters', 'Semisterii', 'ሴሚስተሮች'], ['Current semester', 'Semisterii amma jiru', 'አሁን ያለው ሴሚስተር'],
['Assessment components (name:weight, total 100)', 'Gartokkeewwan madaallii (maqaa:ulfaatina, waliigala 100)', 'የግምገማ ክፍሎች (ስም:ክብደት፣ ድምር 100)'],
['Tie-break subject', 'Gosa barnootaa wal-qixxaatinsa addaan baasu', 'እኩልነትን የሚለይ የትምህርት ዓይነት'], ['Grades', 'Kutaalee', 'ክፍሎች'], ['Sections / classes', 'Kutaa xixiqqaa / kutaalee', 'ምድቦች / ክፍሎች'], ['Departments', 'Muummeewwan', 'ክፍሎች (ዲፓርትመንቶች)'],
['Library categories', 'Gosoota mana kitaabaa', 'የቤተ-መጻሕፍት ምድቦች'], ['Permission categories', 'Gosoota hayyamaa', 'የፈቃድ ምድቦች'], ['Keep audit log (days)', 'Galmee hordoffii eegi (guyyaa)', 'የኦዲት መዝገብ አቆይ (ቀናት)'], ['Keep notifications (days)', 'Beeksisaalee eegi (guyyaa)', 'ማሳወቂያዎችን አቆይ (ቀናት)'],
['Attendance mode', 'Akkaataa argamaa', 'የመገኘት አያያዝ'], ['Per day', 'Guyyaa guyyaan', 'በቀን'], ['Per period', 'Yeroo yerootti', 'በክፍለ ጊዜ'], ['Permission response time (days)', 'Yeroo deebii hayyamaa (guyyaa)', 'የፈቃድ ምላሽ ጊዜ (ቀናት)'], ['Save settings', "Qindaa'ina olkaa'i", 'ቅንብሮችን አስቀምጥ'], ['Settings saved', "Qindaa'inni olkaa'ameera", 'ቅንብሮች ተቀምጠዋል'],
['Natural Science', 'Saayinsii Uumamaa', 'የተፈጥሮ ሳይንስ'], ['Social Science', 'Saayinsii Hawaasaa', 'ማኅበራዊ ሳይንስ'],
['Test', 'Qormaata gabaabaa', 'ፈተና (ቴስት)'], ['Assignment', 'Hojii manaa', 'ምደባ'], ['Mid-term', 'Qormaata walakkaa', 'የመካከለኛ ዓመት ፈተና'], ['Final', 'Qormaata xumuraa', 'የማጠናቀቂያ ፈተና'],
['Semester {0:w}', 'Semisterii {0}', 'ሴሚስተር {0}'], ['Grade {0:w}', 'Kutaa {0}', 'ክፍል {0}'], ['Section {0:w}', 'Kutaa xiqqaa {0}', 'ምድብ {0}'],

// ---------- Parents / accounts ----------
['Parents & guardians', 'Maatii fi Eegdota', 'ወላጆችና አሳዳጊዎች'], ['Parent full name', 'Maqaa guutuu maatii', 'የወላጅ ሙሉ ስም'], ['Phone (SMS)', 'Bilbila (SMS)', 'ስልክ (SMS)'], ['Create parent', 'Maatii uumi', 'ወላጅ ፍጠር'], ['Link to student', 'Barataa waliin hidhi', 'ከተማሪ ጋር አገናኝ'], ['Parent', 'Maatii', 'ወላጅ'], ['Linked students', 'Barattoota hidhaman', 'የተገናኙ ተማሪዎች'],
['Register staff', 'Hojjetaa galmeessi', 'ሠራተኛ መዝግብ'], ['Register & generate sign-in', 'Galmeessi, maqaa fi jecha darbii uumi', 'መዝግብና መግቢያ አመንጭ'],
['Enter the person\'s details. The system makes the username and password. Choose the pages this person may open.', 'Odeeffannoo nama sanaa galchi. Sirni maqaa fayyadamaa fi jecha darbii ofumaa uuma. Fuulawwan nama sanaaf eeyyamaman filadhu.', 'የሰውየውን መረጃ ያስገቡ። ሲስተሙ የተጠቃሚ ስም እና የይለፍ ቃል ራሱ ይፈጥራል። ሰውየው የሚከፍታቸውን ገጾች ይምረጡ።'],
['Job title (optional)', 'Maqaa hojii (filannoo)', 'የሥራ መደብ (አማራጭ)'], ['Other accounts', 'Herregoota biroo', 'ሌሎች መለያዎች'],
['Pages', 'Fuulawwan', 'ገጾች'], ['Reset password', 'Jecha darbii deebisi', 'የይለፍ ቃል ዳግም አስጀምር'], ['Remove', 'Balleessi', 'አስወግድ'],
['Save', 'Olkaa\'i', 'አስቀምጥ'], ['Cancel', 'Dhiisi', 'ሰርዝ'],
['Ticked pages can be opened. Untick to take a page away, tick to give it back.', 'Fuulawwan mallattoo qaban banamu. Fuula irraa fuudhuuf mallattoo kaasi, deebisuuf mallattoo kaa\'i.', 'ምልክት የተደረገባቸው ገጾች መክፈት ይቻላል። ለመውሰድ ምልክቱን ያንሱ፣ ለመመለስ ምልክት ያድርጉ።'],
['Pages updated', 'Fuulawwan haaromfamaniiru', 'ገጾች ተዘምነዋል'], ['Job title', 'Maqaa hojii', 'የሥራ መደብ'], ['Address', 'Teessoo', 'አድራሻ'], ['About me', 'Waa\'ee koo', 'ስለ እኔ'],
['Upload photo', 'Suuraa olkaa\'i', 'ፎቶ ጫን'], ['Photo saved', 'Suuraan olkaa\'ameera', 'ፎቶ ተቀምጧል'], ['Change password', 'Jecha darbii jijjiiri', 'የይለፍ ቃል ቀይር'],
['Choose your own password', 'Jecha darbii kee filadhu', 'የራስዎን የይለፍ ቃል ይምረጡ'], ['Current password', 'Jecha darbii amma jiru', 'አሁን ያለው የይለፍ ቃል'],
['New password (8+ characters)', 'Jecha darbii haaraa (arfii 8+)', 'አዲስ የይለፍ ቃል (8+ ፊደላት)'], ['Save new password', 'Jecha darbii haaraa olkaa\'i', 'አዲስ የይለፍ ቃል አስቀምጥ'], ['Password changed', 'Jecha darbii jijjiirameera', 'የይለፍ ቃል ተቀይሯል'],
['You signed in with a password made by the system. Choose a new password to continue.', 'Jecha darbii sirnaan uumame fayyadamtee seentee jirta. Itti fufuuf jecha darbii haaraa filadhu.', 'ሲስተሙ በፈጠረው የይለፍ ቃል ገብተዋል። ለመቀጠል አዲስ የይለፍ ቃል ይምረጡ።'],
['Please choose a new password before you continue', 'Itti fufuu dura jecha darbii haaraa filadhu', 'ከመቀጠልዎ በፊት አዲስ የይለፍ ቃል ይምረጡ'],
['The Super Administrator has not given you permission for this page', 'Bulchaan Olaanaan fuula kanaaf eeyyama hin kennineef', 'ዋናው አስተዳዳሪ ለዚህ ገጽ ፈቃድ አልሰጠዎትም'],
['Your current password is wrong', 'Jechi darbii amma jiru dogoggora', 'አሁን ያለው የይለፍ ቃል ትክክል አይደለም'], ['Copy', 'Waraabi', 'ቅዳ'], ['Copied', 'Waraabameera', 'ተቀድቷል'],
['Enter the person\'s details. The system makes the username and password. The sign-in link goes to the email; the password goes in a separate message (SMS if a phone is given, otherwise a second email).', 'Odeeffannoo nama sanaa galchi. Sirni maqaa fayyadamaa fi jecha darbii uuma. Linkiin seenuu imeelii irratti, jechi darbii immoo ergaa adda ta\'een ergama (bilbila yoo kennite SMS, yoo kan biraa imeelii lammaffaa).', 'የሰውየውን መረጃ ያስገቡ። ሲስተሙ የተጠቃሚ ስምና የይለፍ ቃል ይፈጥራል። የመግቢያ አገናኙ ወደ ኢሜይሉ፣ የይለፍ ቃሉ ደግሞ በተለየ መልእክት ይላካል (ስልክ ከተሰጠ በSMS፣ ካልሆነ በሁለተኛ ኢሜይል)።'],
['Email (sign-in link)', 'Imeelii (linkii seenuu)', 'ኢሜይል (የመግቢያ አገናኝ)'],
['Phone (password by SMS)', 'Bilbila (jecha darbii SMS)', 'ስልክ (የይለፍ ቃል በSMS)'],
['Language of the messages', 'Afaan ergaa', 'የመልእክቶቹ ቋንቋ'],
['Register & send sign-in', 'Galmeessi fi seenuu ergi', 'መዝግብና መግቢያ ላክ'],
['Also give these roles:', 'Gahee kanas kenni:', 'እነዚህንም ሚናዎች ስጥ፡'],
['This admin may register:', 'Admin kun galmeessuu danda\'u:', 'ይህ አስተዳዳሪ መመዝገብ የሚችለው፡'],
['up to', 'hanga', 'እስከ'],
['people', 'namoota', 'ሰዎች'],
['Sent', 'Ergameera', 'ተልኳል'],
['View only', 'Ilaaluu qofa', 'ማየት ብቻ'],
['Full', 'Guutuu', 'ሙሉ'],
['View only = can read but not change. Full = can read and change. — = page is taken away.', 'Ilaaluu qofa = dubbisuu danda\'a, jijjiiruu hin danda\'u. Guutuu = dubbisuu fi jijjiiruu danda\'a. — = fuulli irraa fuudhameera.', 'ማየት ብቻ = ማንበብ እንጂ መቀየር አይችልም። ሙሉ = ማንበብና መቀየር ይችላል። — = ገጹ ተወስዷል።'],
['The sign-in link was sent to {0:w}. The password was sent separately by SMS. The person opens the link, types the password, and then chooses their own password.', 'Linkiin seenuu {0} irratti ergameera. Jechi darbii SMS\'n adda ergameera. Namichi linkii banee jecha darbii galchee, booda mataa isaa filata.', 'የመግቢያ አገናኙ ወደ {0} ተልኳል። የይለፍ ቃሉ በተለየ በSMS ተልኳል። ሰውየው አገናኙን ከፍቶ የይለፍ ቃሉን ያስገባል፣ ከዚያም የራሱን ይመርጣል።'],
['The sign-in link was sent to {0:w}. The password was sent separately by a second email. The person opens the link, types the password, and then chooses their own password.', 'Linkiin seenuu {0} irratti ergameera. Jechi darbii imeelii lammaffaan adda ergameera. Namichi linkii banee jecha darbii galchee, booda mataa isaa filata.', 'የመግቢያ አገናኙ ወደ {0} ተልኳል። የይለፍ ቃሉ በተለየ በሁለተኛ ኢሜይል ተልኳል። ሰውየው አገናኙን ከፍቶ የይለፍ ቃሉን ያስገባል፣ ከዚያም የራሱን ይመርጣል።'],
['Open your account', 'Herrega kee bani', 'መለያዎን ይክፈቱ'],
['Type the password that was sent to you in the other message.', 'Jecha darbii ergaa kaan siif ergame galchi.', 'በሌላኛው መልእክት የተላከልዎትን የይለፍ ቃል ያስገቡ።'],
['Wrong password', 'Jechi darbii dogoggora', 'የይለፍ ቃሉ ትክክል አይደለም'],
['This link is not valid or has expired. Ask the school for a new one.', 'Linkiin kun hin hojjetu ykn yeroon isaa darbeera. Mana barumsaa irraa haaraa gaafadhu.', 'ይህ አገናኝ ትክክል አይደለም ወይም ጊዜው አልፏል። ከትምህርት ቤቱ አዲስ ይጠይቁ።'],
['A valid email address is required: the sign-in link is sent there', 'Imeelii sirrii barbaachisa: linkiin seenuu achi ergama', 'ትክክለኛ ኢሜይል ያስፈልጋል፤ የመግቢያ አገናኙ ወደዚያ ይላካል'],
['The Super Administrator has not allowed you to register this role', 'Bulchaan Olaanaan gahee kana galmeessuuf eeyyama si hin kennine', 'ዋናው አስተዳዳሪ ይህን ሚና እንዲመዘግቡ አልፈቀደልዎትም'],
['You reached the number of staff you may register', 'Baay\'ina hojjettoota galmeessuu dandeessu irra ga\'te', 'መመዝገብ የሚችሉትን የሰራተኞች ብዛት ደርሰዋል'],
['You can only manage staff you registered', 'Hojjettoota ati galmeessite qofa to\'achuu dandeessa', 'የመዘገቡትን ሰራተኞች ብቻ ማስተዳደር ይችላሉ'],
['Roles', 'Gahee', 'ሚናዎች'],
['Pages updated', 'Fuulawwan haaromfamaniiru', 'ገጾች ተዘምነዋል'],
['Student files', 'Faayila barattootaa', 'የተማሪዎች ፋይል'],
['Keep scanned papers of each student here instead of paper folders. PDF, JPG or PNG, up to 10 MB each. Files are private and open only through a short-lived link.', 'Waraqaa scan godhame barataa tokkoon asitti kuusi, faayila waraqaa bakka bu\'uuf. PDF, JPG ykn PNG, tokkoon hanga 10 MB. Faayilonni dhuunfaadha, linkii yeroo gabaabaa qofaan banamu.', 'የእያንዳንዱን ተማሪ የተቃኙ ወረቀቶች ከወረቀት ፋይል ይልቅ እዚህ ያስቀምጡ። PDF፣ JPG ወይም PNG፣ እያንዳንዳቸው እስከ 10 MB። ፋይሎቹ የግል ናቸው፤ በአጭር ጊዜ አገናኝ ብቻ ይከፈታሉ።'],
['Search name or ID', 'Maqaa ykn ID barbaadi', 'ስም ወይም መታወቂያ ፈልግ'],
['Overview', 'Ilaalcha waliigalaa', 'አጠቃላይ እይታ'],
['Show students missing:', 'Barattoota kan hin qabne agarsiisi:', 'የሌላቸውን ተማሪዎች አሳይ፦'],
['Birth certificate', 'Waraqaa dhaloota', 'የልደት የምስክር ወረቀት'],
['Transfer / previous school certificate', 'Waraqaa jijjiirraa / mana barumsaa duraanii', 'የዝውውር / የቀድሞ ትምህርት ቤት ሰርተፊኬት'],
['Previous report card', 'Kaardii qabxii duraanii', 'የቀድሞ ውጤት ካርድ'],
['Health record', 'Galmee fayyaa', 'የጤና መዝገብ'],
['Parent/guardian ID', 'ID Maatii/eegduu', 'የወላጅ/አሳዳጊ መታወቂያ'],
['Other', 'Kan biraa', 'ሌላ'],
['Note (optional)', 'Yaadannoo (filannoo)', 'ማስታወሻ (አማራጭ)'],
['Add file', 'Faayila dabali', 'ፋይል ጨምር'],
['No files yet for this student.', 'Barataa kanaaf faayilli hanga ammaatti hin jiru.', 'ለዚህ ተማሪ እስካሁን ፋይል የለም።'],
['File saved', 'Faayilli olkaa\'ameera', 'ፋይሉ ተቀምጧል'],
['File deleted', 'Faayilli haqameera', 'ፋይሉ ተሰርዟል'],
['Delete', 'Haqi', 'ሰርዝ'],
['View', 'Ilaali', 'ይመልከቱ'],
['Open', 'Bani', 'ክፈት'],
['Choose the kind of document', 'Gosa waraqaa filadhu', 'የሰነዱን አይነት ይምረጡ'],
['This student already has 30 files', 'Barataan kun duraanuu faayila 30 qaba', 'ይህ ተማሪ ቀድሞውኑ 30 ፋይሎች አሉት'],
['File is larger than 10 MB', 'Faayilli 10 MB ol', 'ፋይሉ ከ10 MB በላይ ነው'],
['My school files', 'Faayila mana barumsaa koo', 'የትምህርት ቤት ፋይሎቼ'],
['Papers the school shared with you. You can open them but not change them.', 'Waraqaawwan mana barumsaatiin siif qoodaman. Banuu ni dandeessa, garuu jijjiiruu hin dandeessu.', 'ትምህርት ቤቱ ያጋራዎት ወረቀቶች። መክፈት ይችላሉ እንጂ መቀየር አይችሉም።'],
['The school has not shared any file yet.', 'Manni barumsaa faayila tokkollee hanga ammaatti hin qoodne.', 'ትምህርት ቤቱ እስካሁን ምንም ፋይል አላጋራም።'],
['No student linked yet.', 'Barataan wal-qabsiifame hin jiru.', 'እስካሁን የተገናኘ ተማሪ የለም።'],
['Share with student and parents', 'Barataa fi maatii waliin qoodi', 'ለተማሪውና ለወላጆች አጋራ'],
['Family', 'Maatii', 'ቤተሰብ'],
['Shared · hide', 'Qoodameera · dhoksi', 'ተጋርቷል · ደብቅ'],
['Hidden · share', 'Dhokataa · qoodi', 'ተደብቋል · አጋራ'],
['Accounts', 'Herregoota', 'መለያዎች'], ['Email to invite', 'Imeelii affeeruuf', 'ለመጋበዝ ኢሜይል'], ['Invite by email', 'Imeeliidhaan affeeri', 'በኢሜይል ጋብዝ'], ['Invitation sent', 'Affeerraan ergameera', 'ግብዣ ተልኳል'], ['Roles & access', 'Gahee fi Seensa', 'ሚናዎችና መዳረሻ'],
['Extra roles for this person (comma separated: admin, teacher, librarian, parent)', 'Gahee dabalataa nama kanaaf (qoodamee: admin, teacher, librarian, parent)', 'ለዚህ ሰው ተጨማሪ ሚናዎች (በነጠላ ሰረዝ የተለዩ፡ admin, teacher, librarian, parent)'],
['Withdraw all authority from {0}?', 'Aangoo hunda {0} irraa kaasuu?', 'ሁሉንም ሥልጣን ከ{0} ላይ ማንሳት?'],
['Password', 'Jecha darbii', 'የይለፍ ቃል'],

// ---------- Schools ----------
['Schools', 'Manneen Barnootaa', 'ትምህርት ቤቶች'], ['City', 'Magaalaa', 'ከተማ'], ['Latitude e.g. 9.60', 'Latitude, fkn 9.60', 'ኬክሮስ፣ ምሳሌ 9.60'], ['Longitude e.g. 41.85', 'Longitude, fkn 41.85', 'ኬንትሮስ፣ ምሳሌ 41.85'], ['Max school admins (3)', 'Bulchitoota mana barnootaa hanga ol’aanaa (3)', 'ከፍተኛ የትምህርት ቤት አስተዳዳሪዎች (3)'],
['Register school', 'Mana barnootaa galmeessi', 'ትምህርት ቤት መዝግብ'], ['Max admins', 'Bulchitoota hanga ol’aanaa', 'ከፍተኛ አስተዳዳሪዎች'], ['Position', 'Iddoo', 'አቀማመጥ'],

// ---------- Report card ----------
['{0} · Report Card', '{0} · Kaardii Qabxii', '{0} · የውጤት ካርድ'], ['Academic year {0}', 'Waggaa barnootaa {0}', 'የትምህርት ዘመን {0}'],
['Conduct', 'Amala', 'ጠባይ'], ['Absent (days)', 'Hin argamne (guyyaa)', 'የቀረባቸው (ቀናት)'], ['Rank · {0}', 'Sadarkaa · {0}', 'ደረጃ · {0}'], ['Days present', 'Guyyaa argame', 'የተገኙባቸው ቀናት'],
['Average of a subject = mean of its semester scores (90 and 98 → 94). * = not all assessments are entered yet; the score is out of 100 for what is graded so far.', 'Giddugaleessi gosa barnootaa = giddugaleessa qabxii semisterii isaa (90 fi 98 → 94). * = qabxiin madaallii hundi hin galfamne; qabxiin 100 keessaa kan hanga ammaa madaalame dha.', 'የአንድ ትምህርት አማካይ = የሴሚስተር ውጤቶቹ አማካይ (90 እና 98 → 94)። * = ሁሉም ግምገማዎች ገና አልገቡም፤ ውጤቱ እስካሁን ከተመዘነው ከ100 ነው።'],
['Homeroom teacher signature: ____________ Director: ____________', 'Mallattoo barsiisaa kutaa: ____________ Daayirektara: ____________', 'የክፍል ኃላፊ መምህር ፊርማ፡ ____________ ዳይሬክተር፡ ____________'],
['Conduct (A–F)', 'Amala (A–F)', 'ጠባይ (A–F)'], ['Absent days (blank = from attendance)', 'Guyyaa hin argamne (duwwaa = argama irraa)', 'የቀሩ ቀናት (ባዶ = ከመገኘት)'], ['Save conduct / absent', "Amala / hin argamne olkaa'i", 'ጠባይ / መቅረት አስቀምጥ'],
['INC = Incomplete: {0}. Not counted in total, average or rank until cleared.', 'INC = Guutuu miti: {0}. Hanga qulqullaa’utti waliigala, giddugaleessa ykn sadarkaa keessatti hin lakkaa’amu.', 'INC = ያልተሟላ፡ {0}። እስኪጸዳ ድረስ በድምር፣ በአማካይ ወይም በደረጃ አይቆጠርም።'],
['all subjects', 'gosoota barnootaa hunda', 'ሁሉም የትምህርት ዓይነቶች'], ['All subjects', 'Gosoota barnootaa hunda', 'ሁሉም የትምህርት ዓይነቶች'],
['Missed exam', 'Qormaata dabarse', 'ያመለጠ ፈተና'], ['Discipline problem', 'Rakkoo amala', 'የዲሲፕሊን ችግር'],

// ---------- Marks ----------
['Marks entry', 'Galchaa Qabxii', 'ውጤት ማስገቢያ'], ['Marks are', 'Qabxiin', 'ውጤቶች'], ['Score', 'Qabxii', 'ውጤት'], ['Save mark', "Qabxii olkaa'i", 'ውጤት አስቀምጥ'], ['Excel:', 'Excel:', 'ኤክሴል፦'], ['Download template', 'Fakkeenya buufadhu', 'አብነት አውርድ'],
['Incomplete (INC)', 'Guutuu miti (INC)', 'ያልተሟላ (INC)'], ['For a student who did not take the exam or has a discipline problem. The subject is left out of total, average and rank until you clear it or enter the score.', 'Barataa qormaata hin fudhanne ykn rakkoo amalaa qabuuf. Gosti barnootaa sun hanga isin qulqulleessitan ykn qabxii galchitanitti waliigala, giddugaleessa fi sadarkaa keessaa ba’a.', 'ፈተና ላልወሰደ ወይም የዲሲፕሊን ችግር ላለበት ተማሪ። እስኪያጸዱት ወይም ውጤት እስኪያስገቡ ድረስ የትምህርት ዓይነቱ ከድምር፣ ከአማካይና ከደረጃ ውጭ ይሆናል።'],
['Note (optional)', 'Yaada (filannoo)', 'ማስታወሻ (አማራጭ)'], ['Mark Incomplete', 'Guutuu miti jedhii mallatteessi', 'ያልተሟላ ብለህ ምልክት አድርግ'], ['Marked Incomplete', 'Guutuu miti jedhamee mallattaa’eera', 'ያልተሟላ ተብሎ ተመልክቷል'],
['This mark already exists. Your change was sent to an administrator for approval.', 'Qabxiin kun duraanuu jira. Jijjiirraan keessan mirkaneessuuf bulchaatti ergameera.', 'ይህ ውጤት አስቀድሞ አለ። ለውጥዎ ለማጽደቅ ወደ አስተዳዳሪ ተልኳል።'], ['Saved ✓ — average and rank updated', "Olkaa'ameera ✓ — giddugaleessi fi sadarkaan haaromfameera", 'ተቀምጧል ✓ — አማካይና ደረጃ ተዘምኗል'],
['Imported {0}, awaiting approval {1}, failed {2}.', 'Galfameera {0}, mirkaneessa eegaa jira {1}, kan hin milkoofne {2}.', 'የገቡ {0}፣ ማጽደቅ የሚጠብቁ {1}፣ ያልተሳኩ {2}።'],
['Imported {0}, awaiting approval {1}, failed {2}. {3}', 'Galfameera {0}, mirkaneessa eegaa jira {1}, kan hin milkoofne {2}. {3}', 'የገቡ {0}፣ ማጽደቅ የሚጠብቁ {1}፣ ያልተሳኩ {2}። {3}'],
['{0} marked Incomplete ({1}) for {2}', '{0} guutuu miti jedhamee mallattaa’eera ({1}) {2} f', '{0} ያልተሟላ ተብሎ ተመልክቷል ({1}) ለ{2}'],
['Your mark change for {0} ({1}) was {2}', 'Jijjiirraan qabxii keessanii {0} ({1}) {2}', 'የ{0} ({1}) የውጤት ለውጥዎ {2}'],
['New {0} mark for {1}: {2}', 'Qabxii {0} haaraa {1} f: {2}', 'የ{1} አዲስ የ{0} ውጤት፡ {2}'],
['Mark change approvals', 'Mirkaneessa jijjiirraa qabxii', 'የውጤት ለውጥ ማጽደቂያ'], ['Teachers can enter a mark once. Changing it later needs your approval.', 'Barsiisonni qabxii altokko galchu. Booda jijjiiruuf mirkaneessa keessan barbaachisa.', 'መምህራን ውጤት አንድ ጊዜ ማስገባት ይችላሉ። ከዚያ በኋላ ለመቀየር የእርስዎ ማጽደቅ ያስፈልጋል።'], ['Change', 'Jijjiirraa', 'ለውጥ'], ['No requests', 'Gaaffiin hin jiru', 'ጥያቄ የለም'],

// ---------- Requests / documents ----------
['Document verification', 'Mirkaneessa sanadaa', 'የሰነድ ማረጋገጫ'], ['Transcript request', 'Gaaffii transkiriptii', 'የትራንስክሪፕት ጥያቄ'], ["Student registration (type = child's name, note = grade, section)", 'Galmee barataa (gosa = maqaa daa’imaa, yaada = kutaa, kutaa xiqqaa)', 'የተማሪ ምዝገባ (ዓይነት = የልጅ ስም፣ ማስታወሻ = ክፍል፣ ምድብ)'],
['ID card replacement', 'Kaardii eenyummaa bakka buusuu', 'የመታወቂያ ካርድ ምትክ'], ['Status verification', 'Mirkaneessa haala', 'የሁኔታ ማረጋገጫ'], ['General inquiry', 'Gaaffii waliigalaa', 'አጠቃላይ ጥያቄ'], ['e.g. Grade 8 certificate', 'fkn Ragaa Kutaa 8', 'ምሳሌ፡ የ8ኛ ክፍል ሰርተፍኬት'],
['Open file', 'Faayila bani', 'ፋይል ክፈት'], ['Upload new document', "Sanada haaraa olkaa'i", 'አዲስ ሰነድ ጫን'], ['Resubmitted {0:w}×', 'Altokko caalaa deebi’ee ergameera {0}×', 'እንደገና ገብቷል {0}×'], ['No requests yet', 'Gaaffiin hin jiru', 'እስካሁን ጥያቄ የለም'], ['Reason', 'Sababa', 'ምክንያት'],
['Notifications', 'Beeksisaalee', 'ማሳወቂያዎች'], ['No notifications yet.', 'Beeksisni hin jiru.', 'እስካሁን ማሳወቂያ የለም።'],
['Official transcript Grades 7–8 (special boarding school)', 'Transkiriptii ofiisaalaa Kutaa 7–8 (mana barnootaa addaa buufataa)', 'ይፋዊ ትራንስክሪፕት 7–8ኛ ክፍል (ልዩ አዳሪ ትምህርት ቤት)'], ['Official transcript Grades 9–12 (university)', 'Transkiriptii ofiisaalaa Kutaa 9–12 (yuunivarsiitii)', 'ይፋዊ ትራንስክሪፕት 9–12ኛ ክፍል (ዩኒቨርሲቲ)'],
['Request sent to the school', 'Gaaffiin mana barnootaatti ergameera', 'ጥያቄው ወደ ትምህርት ቤቱ ተልኳል'],
['{0}: {1}', '{0}: {1}', '{0}፡ {1}'],
['Your registration is approved. Sign in with your ID number ({0}) and upload your photo to get your ID card.', "Galmeen keessan mirkanaa'eera. Lakkoofsa eenyummaa keessaniin ({0}) seenaatii suuraa keessan olkaa'aa kaardii eenyummaa argadhaa.", 'ምዝገባዎ ጸድቋል። በመታወቂያ ቁጥርዎ ({0}) ገብተው ፎቶዎን በመጫን መታወቂያ ካርድዎን ያግኙ።'],
['{0} was absent on {1}', '{0} guyyaa {1} hin argamne', '{0} በ{1} አልተገኘም'],

// ---------- Audit, reports, backups ----------
['Audit log', 'Galmee Hordoffii', 'የኦዲት መዝገብ'], ['Time', 'Yeroo', 'ሰዓት'], ['No activity yet', 'Sochiin hin jiru', 'እስካሁን እንቅስቃሴ የለም'],
['Reports & analytics', 'Gabaasaa fi xiinxala', 'ሪፖርቶችና ትንተና'], ['Export Excel', 'Excel baasi', 'ኤክሴል ላክ'], ['Fees collected (ETB)', 'Kaffaltii walitti qabame (ETB)', 'የተሰበሰበ ክፍያ (ETB)'], ['{0} permissions', 'Hayyama {0}', '{0} ፈቃዶች'],
['Students by school', 'Barattoota mana barnootaan', 'ተማሪዎች በትምህርት ቤት'], ['Students by class', 'Barattoota kutaan', 'ተማሪዎች በክፍል'], ['Performance by subject', 'Bu’aa gosa barnootaan', 'አፈጻጸም በትምህርት ዓይነት'], ['Library uploads & downloads', 'Mana kitaabaa: olkaa’uu fi buufachuu', 'የቤተ-መጻሕፍት ጭነትና ማውረድ'],
['Ranking (top 10)', 'Sadarkaa (10 olaanoo)', 'ደረጃ (ምርጥ 10)'], ['User activity', 'Sochii fayyadamaa', 'የተጠቃሚ እንቅስቃሴ'], ['By grade', 'Kutaadhaan', 'በክፍል'],
['Teachers', 'Barsiisota', 'መምህራን'], ['Parents', 'Maatii', 'ወላጆች'], ['Id Cards', 'Kaardiiwwan eenyummaa', 'መታወቂያ ካርዶች'], ['Overdue Fees', 'Kaffaltii yeroon darbe', 'ጊዜያቸው ያለፉ ክፍያዎች'],
['students', 'barattoota', 'ተማሪዎች'], ['school', 'mana barnootaa', 'ትምህርት ቤት'], ['class', 'kutaa', 'ክፍል'], ['grade', 'kutaa', 'ክፍል'], ['average', 'giddugaleessa', 'አማካይ'], ['attendance', 'argama', 'መገኘት'], ['subject', 'gosa barnootaa', 'የትምህርት ዓይነት'], ['status', 'haala', 'ሁኔታ'], ['count', 'baay’ina', 'ብዛት'], ['name', 'maqaa', 'ስም'], ['rank', 'sadarkaa', 'ደረጃ'], ['total', 'waliigala', 'ድምር'], ['role', 'gahee', 'ሚና'], ['user', 'fayyadamaa', 'ተጠቃሚ'], ['action', 'hojii', 'ድርጊት'], ['actions', 'hojiiwwan', 'ድርጊቶች'],
['Backups', 'Kuusaa Eegumsaa', 'ምትኬዎች'], ['A backup is made automatically every day and kept for 14 days.', 'Kuusaan eegumsaa guyyaa guyyaan ofumaan hojjetama; guyyaa 14tiif eegama.', 'ምትኬ በየቀኑ በራሱ ይሠራል፤ ለ14 ቀናት ይቆያል።'], ['Back up now', 'Amma kuusi', 'አሁን ምትኬ ያዝ'], ['Backup', 'Kuusaa eegumsaa', 'ምትኬ'], ['Restore {0}? Current data is backed up first.', '{0} deebisuu? Dura daataan amma jiru ni kuusama.', '{0} ይመለስ? መጀመሪያ አሁን ያለው መረጃ ምትኬ ይያዛል።'], ['Backup restored', 'Kuusaan deebi’eera', 'ምትኬ ተመልሷል'],

// ---------- Profile, location ----------
['Email notifications', 'Beeksisa imeeliidhaan', 'የኢሜይል ማሳወቂያዎች'], ['SMS notifications', 'Beeksisa SMSn', 'የSMS ማሳወቂያዎች'], ['Location sharing', 'Iddoo ofii qooduu', 'አካባቢ ማጋራት'],
['If you agree, the Super Administrator can see your position on the staff map while you use the system. You can stop at any time.', 'Yoo walii galtan, Bulchaan Olaanaan yeroo sirna kana fayyadamtan iddoo keessan kaartaa hojjettootaa irratti arguu danda’a. Yeroo barbaaddanitti dhaabuu dandeessu.', 'ከተስማሙ፣ ሥርዓቱን በሚጠቀሙበት ጊዜ ዋና አስተዳዳሪው አካባቢዎን በሠራተኞች ካርታ ላይ ማየት ይችላል። በማንኛውም ጊዜ ማቆም ይችላሉ።'],
['Share my location with the Super Administrator', 'Iddoo koo Bulchaa Olaanaa waliin qoodi', 'አካባቢዬን ከዋና አስተዳዳሪው ጋር አጋራ'], ['Profile saved', "Profaayilii olkaa'ameera", 'መገለጫ ተቀምጧል'], ['Location sharing is on', 'Iddoo qooduun banaadha', 'አካባቢ ማጋራት በርቷል'], ['Location sharing is off', 'Iddoo qooduun cufaadha', 'አካባቢ ማጋራት ጠፍቷል'],
['Staff map', 'Kaartaa Hojjettootaa', 'የሠራተኞች ካርታ'], ['Teachers and administrators appear here only when they have agreed to share their location. Positions update while they use the system.', 'Barsiisonni fi bulchitoonni yeroo iddoo isaanii qooduuf walii galan qofa asitti mul’atu. Iddoon yeroo sirna fayyadamanitti haaromfama.', 'መምህራንና አስተዳዳሪዎች እዚህ የሚታዩት አካባቢያቸውን ለማጋራት ሲስማሙ ብቻ ነው። ሥርዓቱን በሚጠቀሙበት ጊዜ አካባቢው ይዘምናል።'], ['Location sharing', 'Iddoo qooduu', 'አካባቢ ማጋራት'], ['Last seen', 'Yeroo dhumaa mul’ate', 'መጨረሻ የታየው'],
['not recent', 'dhiheenya miti', 'የቅርብ ጊዜ አይደለም'],

// ---------- Assignments, exams, classes ----------
['Teacher assignments', 'Ramaddii barsiisotaa', 'የመምህራን ምደባ'], ['Teachers can enter marks and attendance only for these classes and subjects.', 'Barsiisonni qabxii fi argama kutaalee fi gosoota barnootaa kana qofaaf galchuu danda’u.', 'መምህራን ውጤትና መገኘት ማስገባት የሚችሉት ለእነዚህ ክፍሎችና የትምህርት ዓይነቶች ብቻ ነው።'],
['Exam schedule', 'Sagantaa Qormaataa', 'የፈተና መርሐ ግብር'], ['Add exam', 'Qormaata dabali', 'ፈተና ጨምር'], ['9:00–11:00', '9:00–11:00', '9:00–11:00'], ['No exams scheduled', 'Qormaanni hin sagantaa’in', 'የተያዘ ፈተና የለም'],
['Classes & staff', 'Kutaawwan fi Hojjettoota', 'ክፍሎችና ሠራተኞች'], ['Homeroom teacher', 'Barsiisaa kutaa', 'የክፍል ኃላፊ መምህር'], ['Add class', 'Kutaa dabali', 'ክፍል ጨምር'], ['Delete this class?', 'Kutaa kana haquu?', 'ይህ ክፍል ይሰረዝ?'], ['Departments and attendance duty', 'Muummeewwan fi itti gaafatamummaa argamaa', 'ክፍሎችና የመገኘት ኃላፊነት'], ['Takes attendance for all classes', 'Argama kutaalee hundaaf qaba', 'ለሁሉም ክፍሎች መገኘት ይይዛል'], ['Homeroom teacher', 'Barsiisaa kutaa', 'የክፍል ኃላፊ መምህር'], ['Students', 'Barattoota', 'ተማሪዎች'],

// ---------- Transcripts ----------
['Transcripts', 'Transkiriptii', 'ትራንስክሪፕቶች'], ['Special boarding school admission: Grades 7–8 · University admission: Grades 9–12', 'Seensa mana barnootaa buufataa addaa: Kutaa 7–8 · Seensa yuunivarsiitii: Kutaa 9–12', 'ለልዩ አዳሪ ትምህርት ቤት መግቢያ፡ 7–8ኛ ክፍል · ለዩኒቨርሲቲ መግቢያ፡ 9–12ኛ ክፍል'],
['Special boarding school (Grades 7–8)', 'Mana barnootaa buufataa addaa (Kutaa 7–8)', 'ልዩ አዳሪ ትምህርት ቤት (7–8ኛ ክፍል)'], ['University (Grades 9–12)', 'Yuunivarsiitii (Kutaa 9–12)', 'ዩኒቨርሲቲ (9–12ኛ ክፍል)'],
['Keep results for the transcript', 'Bu’aa transkiriptiif eegi', 'ውጤቶችን ለትራንስክሪፕት አስቀምጥ'], ["At the end of the academic year, save this year's results of all active students into their transcripts.", "Dhuma waggaa barnootaa irratti bu'aa barattoota hundaa waggaa kanaa transkiriptii isaanii keessatti olkaa'i.", 'በትምህርት ዘመኑ መጨረሻ የሁሉም ንቁ ተማሪዎች የዚህን ዓመት ውጤት በትራንስክሪፕታቸው ውስጥ አስቀምጥ።'],
['Archive {0} results', 'Bu’aa {0} kuusi', 'የ{0} ውጤቶችን አስቀምጥ'], ['Add or correct a yearly record', 'Galmee waggaa dabali ykn sirreessi', 'ዓመታዊ መዝገብ ጨምር ወይም አስተካክል'],
['Year e.g. 2023/24', 'Waggaa, fkn 2023/24', 'ዓመት፣ ምሳሌ 2023/24'], ['Rank', 'Sadarkaa', 'ደረጃ'], ['Out of', 'Keessaa', 'ከ'], ['Days present', 'Guyyaa argame', 'የተገኙባቸው ቀናት'], ['School days', 'Guyyaa barnootaa', 'የትምህርት ቀናት'], ['Year conduct (A–F)', 'Amala waggaa (A–F)', 'የዓመት ጠባይ (A–F)'],
['Conduct Sem 1', 'Amala Sem 1', 'ጠባይ ሴሚ 1'], ['Absent Sem 1', 'Hin argamne Sem 1', 'መቅረት ሴሚ 1'], ['Conduct Sem 2', 'Amala Sem 2', 'ጠባይ ሴሚ 2'], ['Absent Sem 2', 'Hin argamne Sem 2', 'መቅረት ሴሚ 2'], ['Result automatic', 'Bu’aan ofumaan', 'ውጤት በራስ-ሰር'], ['Promoted', 'Ceesifame', 'ተሸጋግሯል'], ['Not promoted', 'Hin ceesifamne', 'አልተሸጋገረም'],
['Remarks', 'Yaada', 'አስተያየት'], ['Save record', "Galmee olkaa'i", 'መዝገብ አስቀምጥ'], ['Record saved', "Galmeen olkaa'ameera", 'መዝገብ ተቀምጧል'], ['Delete this yearly record?', 'Galmee waggaa kana haquu?', 'ይህ ዓመታዊ መዝገብ ይሰረዝ?'],
['National or regional examination result', 'Bu’aa qormaata biyyaalessaa ykn naannoo', 'የብሔራዊ ወይም የክልል ፈተና ውጤት'], ['Examination e.g. EGSECE', 'Qormaata, fkn EGSECE', 'ፈተና፣ ምሳሌ EGSECE'], ['Year', 'Waggaa', 'ዓመት'], ['Subject: score (one per line)', 'Gosa barnootaa: qabxii (tokko sararaan tokko)', 'የትምህርት ዓይነት፡ ውጤት (በአንድ መስመር አንድ)'], ['Save result', "Bu'aa olkaa'i", 'ውጤት አስቀምጥ'], ['Result saved', "Bu'aan olkaa'ameera", 'ውጤት ተቀምጧል'],
['Semester 1, one per line: Mathematics: 85 English: 78', 'Semisterii 1, tokko sararaan tokko: Mathematics: 85 English: 78', 'ሴሚስተር 1፣ በአንድ መስመር አንድ፡ Mathematics: 85 English: 78'], ['Semester 2, one per line', 'Semisterii 2, tokko sararaan tokko', 'ሴሚስተር 2፣ በአንድ መስመር አንድ'],
['Not complete yet:', 'Amma illee guutuu miti:', 'ገና አልተሟላም፦'], ['Complete', 'Guutuu', 'የተሟላ'], ['No yearly records yet.', 'Galmeen waggaa hin jiru.', 'እስካሁን ዓመታዊ መዝገብ የለም።'],
['Download preview PDF', 'PDF dursee ilaaluu buufadhu', 'ቅድመ እይታ PDF አውርድ'], ['Download unofficial PDF', 'PDF ofiisaalaa hin taane buufadhu', 'ይፋዊ ያልሆነ PDF አውርድ'], ['Issue official PDF (with verification code)', 'PDF ofiisaalaa baasi (koodii mirkaneessaa waliin)', 'ይፋዊ PDF ስጥ (ከማረጋገጫ ኮድ ጋር)'], ['Request official copy', 'Kopii ofiisaalaa gaafadhu', 'ይፋዊ ቅጂ ጠይቅ'],
['Issue anyway?', 'Akkasuma baasuu?', 'ቢሆንም ይሰጥ?'], ['Save this academic year\'s results of all active students?', "Bu'aa waggaa barnootaa kanaa barattoota hundaa olkaa'uu?", 'የዚህን ትምህርት ዘመን የሁሉም ንቁ ተማሪዎች ውጤት ላስቀምጥ?'], ['Archived {0} students', 'Barattoonni {0} kuusamaniiru', '{0} ተማሪዎች ተቀምጠዋል'],
['Record saved', "Galmeen olkaa'ameera", 'መዝገብ ተቀምጧል'], ['Request sent to the school', 'Gaaffiin mana barnootaatti ergameera', 'ጥያቄው ወደ ትምህርት ቤቱ ተልኳል'],

// ---------- Server messages ----------
['New {0} permission from {1}', 'Gaaffii hayyama {0} haaraan {1} irraa dhufe', 'ከ{1} አዲስ የ{0} ፈቃድ ጥያቄ'],
['Mark change waiting for your approval: {0}', 'Jijjiirraan qabxii mirkaneessa keessan eegaa jira: {0}', 'ማጽደቅዎን የሚጠብቅ የውጤት ለውጥ፡ {0}'],
['New {0} request from {1}', 'Gaaffiin {0} haaraan {1} irraa dhufe', 'ከ{1} አዲስ የ{0} ጥያቄ'],
['{0} mark changes await your approval', 'Jijjiirraan qabxii {0} mirkaneessa keessan eegaa jira', '{0} የውጤት ለውጦች ማጽደቅዎን ይጠብቃሉ'],
['{0} resubmitted: {1}', '{0} deebisee ergeera: {1}', '{0} እንደገና አስገብቷል፡ {1}'],
['{0} uploaded a photo', '{0} suuraa olkaa’eera', '{0} ፎቶ ጭኗል'],
['{0} asks to be linked to {1}', '{0} {1} waliin akka hidhamu gaafateera', '{0} ከ{1} ጋር እንዲገናኝ ጠይቋል'],
['Timetable for {0:w} was updated', 'Sagantaan kutaa {0} haaromfameera', 'የ{0} ክፍል መርሐ ግብር ተዘምኗል'],
['Invitation sent', 'Affeerraan ergameera', 'ግብዣ ተልኳል'],
['Wrong username or password', 'Maqaan fayyadamaa ykn jechi darbii dogoggora', 'የተጠቃሚ ስም ወይም የይለፍ ቃል ትክክል አይደለም'],
['Too many requests. Please wait a minute.', 'Gaaffiin baay’ate. Mee daqiiqaa tokko eegaa.', 'ብዙ ጥያቄዎች። እባክዎ አንድ ደቂቃ ይጠብቁ።'],
['Too many requests. Try again later.', 'Gaaffiin baay’ate. Booda yaalaa.', 'ብዙ ጥያቄዎች። ቆይተው እንደገና ይሞክሩ።'],
['Too many requests', 'Gaaffiin baay’ate', 'ብዙ ጥያቄዎች'],
['Too many wrong attempts. Try again in {0} minutes.', 'Yaalii dogoggoraa baay’ate. Daqiiqaa {0} booda yaalaa.', 'ብዙ የተሳሳቱ ሙከራዎች። ከ{0} ደቂቃ በኋላ እንደገና ይሞክሩ።'],
['Your registration has not been approved yet. Please wait for the school.', "Galmeen keessan amma illee hin mirkanoofne. Mana barnootaa eegaa.", 'ምዝገባዎ ገና አልጸደቀም። እባክዎ ትምህርት ቤቱን ይጠብቁ።'],
['Your account is suspended', 'Herregni keessan dhaabbateera', 'መለያዎ ታግዷል'], ['Your access has been suspended or withdrawn', 'Seensi keessan dhaabbateera ykn kaafameera', 'መዳረሻዎ ታግዷል ወይም ተነስቷል'],
['Wrong authenticator code', 'Koodiin Authenticator dogoggora', 'የአረጋጋጭ ኮዱ ትክክል አይደለም'], ['Enter your 6-digit authenticator code', 'Koodii Authenticator lakkoofsa 6 galchaa', 'ባለ6 አሃዝ የአረጋጋጭ ኮድዎን ያስገቡ'], ['Wrong code, try again', 'Koodiin dogoggora, deebi’ii yaalaa', 'ኮዱ ትክክል አይደለም፣ እንደገና ይሞክሩ'],
['Set up two-factor authentication to continue', 'Itti fufuuf mirkaneessa sadarkaa lamaa qindeessaa', 'ለመቀጠል ባለሁለት ደረጃ ማረጋገጫ ያዋቅሩ'],
['Please sign in', 'Mee seenaa', 'እባክዎ ይግቡ'], ['Not allowed', 'Hin eeyyamamne', 'አይፈቀድም'], ['Not allowed for your role', 'Gahee keessaaf hin eeyyamamne', 'ለሚናዎ አይፈቀድም'], ['This area was switched off for your account', 'Kutaan kun herrega keessaniif cufameera', 'ይህ ክፍል ለመለያዎ ጠፍቷል'],
['Not found', 'Hin argamne', 'አልተገኘም'], ['Not available', 'Hin argamu', 'አይገኝም'], ['Not available for this account', 'Herrega kanaaf hin argamu', 'ለዚህ መለያ አይገኝም'], ['Not your class', 'Kutaa keessan miti', 'የእርስዎ ክፍል አይደለም'],
['Student not found', 'Barataan hin argamne', 'ተማሪው አልተገኘም'], ['Student not found: {0}', 'Barataan hin argamne: {0}', 'ተማሪው አልተገኘም፡ {0}'], ['Teacher not found', 'Barsiisaan hin argamne', 'መምህሩ አልተገኘም'], ['Backup not found', 'Kuusaan eegumsaa hin argamne', 'ምትኬ አልተገኘም'],
['Parent or student not found', 'Maatiin ykn barataan hin argamne', 'ወላጅ ወይም ተማሪ አልተገኘም'], ['Pending request not found', 'Gaaffiin eegaa jiru hin argamne', 'በመጠባበቅ ላይ ያለ ጥያቄ አልተገኘም'], ['No student with this ID number in your school', 'Barataan lakkoofsa eenyummaa kana qabu mana barnootaa keessan keessa hin jiru', 'በትምህርት ቤትዎ ውስጥ ይህ መታወቂያ ቁጥር ያለው ተማሪ የለም'],
['This student is already linked to you', 'Barataan kun duraanuu isin waliin hidhameera', 'ይህ ተማሪ አስቀድሞ ከእርስዎ ጋር ተገናኝቷል'], ['You already asked to link this student', 'Barataa kana hidhuuf duraanuu gaafattaniirtu', 'ይህንን ተማሪ ለማገናኘት አስቀድመው ጠይቀዋል'],
['Name and grade are required', 'Maqaa fi kutaan ni barbaachisu', 'ስም እና ክፍል ያስፈልጋሉ'], ['Name and email are required', 'Maqaa fi imeeliin ni barbaachisu', 'ስም እና ኢሜይል ያስፈልጋሉ'], ['Name, username and password are required', 'Maqaa, maqaa fayyadamaa fi jechi darbii ni barbaachisu', 'ስም፣ የተጠቃሚ ስም እና የይለፍ ቃል ያስፈልጋሉ'],
['Grade and section are required', 'Kutaa fi kutaan xiqqaan ni barbaachisu', 'ክፍል እና ምድብ ያስፈልጋሉ'], ['Grade, term, amount and due date are required', 'Kutaa, yeroo, hanga fi guyyaan xumuraa ni barbaachisu', 'ክፍል፣ ወቅት፣ መጠን እና የመጨረሻ ቀን ያስፈልጋሉ'], ['Title is required', 'Mata dureen ni barbaachisa', 'ርዕስ ያስፈልጋል'], ['School name is required', 'Maqaan mana barnootaa ni barbaachisa', 'የትምህርት ቤት ስም ያስፈልጋል'],
['Year like 2024/25 and a grade are required', 'Waggaa (fkn 2024/25) fi kutaan ni barbaachisu', 'ዓመት (ለምሳሌ 2024/25) እና ክፍል ያስፈልጋሉ'], ['Grade 8, 10 or 12 and the examination name are required', 'Kutaa 8, 10 ykn 12 fi maqaan qormaataa ni barbaachisu', 'ክፍል 8፣ 10 ወይም 12 እና የፈተናው ስም ያስፈልጋሉ'],
['Please describe your request', 'Mee gaaffii keessan ibsaa', 'እባክዎ ጥያቄዎን ይግለጹ'], ['Please name the document or service', 'Mee sanada ykn tajaajila maqaa baasaa', 'እባክዎ ሰነዱን ወይም አገልግሎቱን ይሰይሙ'], ['Choose a reason', 'Sababa filadhaa', 'ምክንያት ይምረጡ'], ['Choose a school', 'Mana barnootaa filadhaa', 'ትምህርት ቤት ይምረጡ'], ['Choose boarding or university', 'Buufataa ykn yuunivarsiitii filadhaa', 'አዳሪ ወይም ዩኒቨርሲቲ ይምረጡ'],
['Score must be 0–100', 'Qabxiin 0–100 ta’uu qaba', 'ውጤቱ 0–100 መሆን አለበት'], ['Unknown subject', 'Gosti barnootaa hin beekamu', 'ያልታወቀ የትምህርት ዓይነት'], ['Unknown semester', 'Semisteriin hin beekamu', 'ያልታወቀ ሴሚስተር'], ['Unknown subject or assessment component', 'Gosti barnootaa ykn gartokkeen madaallii hin beekamu', 'ያልታወቀ የትምህርት ዓይነት ወይም የግምገማ ክፍል'],
['Marks are locked. Ask an administrator.', 'Qabxiin cufameera. Bulchaa gaafadhaa.', 'ውጤቶች ተቆልፈዋል። አስተዳዳሪውን ይጠይቁ።'], ['Component weights must add up to 100', 'Ulfaatinni gartokkeewwanii waliigalaan 100 ta’uu qaba', 'የክፍሎቹ ክብደት ድምር 100 መሆን አለበት'],
['Username already exists', 'Maqaan fayyadamaa duraanuu jira', 'የተጠቃሚ ስሙ አስቀድሞ አለ'], ['This email is already registered', 'Imeelii kun duraanuu galmeeffameera', 'ይህ ኢሜይል አስቀድሞ ተመዝግቧል'], ['Use at least 8 characters', 'Yoo xiqqaate arfii 8 fayyadamaa', 'ቢያንስ 8 ቁምፊዎችን ይጠቀሙ'],
['This link is invalid or expired', 'Hidhaan kun sirrii miti ykn yeroon isaa darbeera', 'ይህ አገናኝ ልክ ያልሆነ ወይም ጊዜው ያለፈ ነው'], ['Link expired. Open the file again from the app.', 'Yeroon hidhaa darbeera. Faayila deebisaa appii irraa bani.', 'አገናኙ ጊዜው አልፏል። ፋይሉን ከመተግበሪያው እንደገና ይክፈቱ።'],
['The last active Super Administrator cannot be suspended or removed', 'Bulchaan Olaanaan hojiirra jiru isa dhumaa dhaabamuu ykn kaafamuu hin danda’u', 'የመጨረሻው ንቁ ዋና አስተዳዳሪ ሊታገድ ወይም ሊወገድ አይችልም'],
['Only the Super Administrator registers school administrators', 'Bulchaan Olaanaan qofa bulchitoota mana barnootaa galmeessa', 'የትምህርት ቤት አስተዳዳሪዎችን መመዝገብ የሚችለው ዋና አስተዳዳሪው ብቻ ነው'], ['School administrators can create parent accounts only', 'Bulchitoonni mana barnootaa herrega maatii qofa uumuu danda’u', 'የትምህርት ቤት አስተዳዳሪዎች የወላጅ መለያ ብቻ መፍጠር ይችላሉ'], ['School administrators can invite parents only', 'Bulchitoonni mana barnootaa maatii qofa affeeruu danda’u', 'የትምህርት ቤት አስተዳዳሪዎች ወላጆችን ብቻ መጋበዝ ይችላሉ'],
['Move the students out of this class first', 'Dura barattoota kutaa kanaa baasaa', 'በመጀመሪያ ተማሪዎቹን ከዚህ ክፍል ያስወጡ'], ['This class already has an exam at that time', 'Kutaan kun yeroo sana qormaata qaba', 'ይህ ክፍል በዚያ ሰዓት አስቀድሞ ፈተና አለው'],
['The student is not active', 'Barataan hojiirra hin jiru', 'ተማሪው ንቁ አይደለም'], ['Upload the student photo first', 'Dura suuraa barataa olkaa’aa', 'መጀመሪያ የተማሪውን ፎቶ ይጫኑ'], ['No photo', 'Suuraan hin jiru', 'ፎቶ የለም'], ['Your registration must be approved (Active) before you can upload a photo', "Suuraa olkaa'uu dura galmeen keessan mirkanaa'uu (Hojiirra) qaba", 'ፎቶ ከመጫንዎ በፊት ምዝገባዎ መጽደቅ (ንቁ መሆን) አለበት'],
['Invalid position', 'Iddoon sirrii miti', 'ልክ ያልሆነ አቀማመጥ'], ['Location sharing is off', 'Iddoo qooduun cufaadha', 'አካባቢ ማጋራት ጠፍቷል'], ['Only PDF files are allowed', 'Faayilli PDF qofa eeyyamama', 'የPDF ፋይሎች ብቻ ይፈቀዳሉ'], ['File is larger than 20 MB', 'Faayilli kun 20 MB caalaa', 'ፋይሉ ከ20 ሜባ በላይ ነው'], ['Download is not allowed for this resource', 'Qabeenya kanaaf buufachuun hin eeyyamamne', 'ለዚህ ግብዓት ማውረድ አይፈቀድም'],
['This request is not waiting for a new document', 'Gaaffiin kun sanada haaraa hin eegu', 'ይህ ጥያቄ አዲስ ሰነድ እየጠበቀ አይደለም'], ['Absent days must be a whole number', 'Guyyaan hin argamne lakkoofsa guutuu ta’uu qaba', 'የቀሩ ቀናት ሙሉ ቁጥር መሆን አለባቸው'],
['Could not create the ID card: {0}', 'Kaardii eenyummaa uumuun hin danda’amne: {0}', 'የመታወቂያ ካርዱን መፍጠር አልተቻለም፡ {0}'], ['Could not create the PDF: {0}', 'PDF uumuun hin danda’amne: {0}', 'PDF መፍጠር አልተቻለም፡ {0}'], ['The transcript is incomplete: {0}', 'Transkiriptiin guutuu miti: {0}', 'ትራንስክሪፕቱ ያልተሟላ ነው፡ {0}'],
['Request failed', 'Gaaffiin hin milkoofne', 'ጥያቄው አልተሳካም'],
];

const LANGS = { en: 'English', om: 'Afaan Oromoo', am: 'አማርኛ' }, SEPS = [' · ', '; ', ': ', ' — '];
const norm = s => String(s).replace(/\s+/g, ' ').trim(), rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const DICT = { om: Object.create(null), am: Object.create(null) }, TPL = { om: [], am: [] };
ROWS.forEach(([en, om, am]) => { const k = norm(en);
  [['om', om], ['am', am]].forEach(([l, v]) => { if (!v) return;
    if (!/\{\d(:w)?\}/.test(k)) { DICT[l][k] = v; return; }
    const re = /\{(\d)(:w)?\}/g, idx = []; let src = '^', last = 0, m;
    while ((m = re.exec(k))) { src += rx(k.slice(last, m.index)) + (m[2] ? '(\\S+)' : '(.+?)'); idx.push(+m[1]); last = re.lastIndex; }
    TPL[l].push({ re: new RegExp(src + rx(k.slice(last)) + '$'), idx, out: v, len: k.length }); }); });
TPL.om.sort((a, b) => b.len - a.len); TPL.am.sort((a, b) => b.len - a.len);

// d(): translate one piece of text, or return null when nothing in it is known
function d(s, l) { const k = norm(s); if (!k) return null;
  const h = DICT[l][k]; if (h !== undefined) return h;
  for (const t of TPL[l]) { const m = t.re.exec(k); if (m) return t.out.replace(/\{(\d)\}/g, (_, n) => { const c = m[t.idx.indexOf(+n) + 1]; return d(c, l) ?? c; }); }
  for (const sep of SEPS) if (k.includes(sep)) { let hit = false; const o = k.split(sep).map(p => { const r = d(p, l); if (r !== null) hit = true; return r ?? p; }); if (hit) return o.join(sep === ': ' && l === 'am' ? '፡ ' : sep); }
  let m = /^([^\p{L}\p{N}]+)(.+)$/u.exec(k); if (m) { const r = d(m[2], l); if (r !== null) return m[1] + r; }
  m = /^(.+?) \((.+)\)(.*)$/.exec(k); if (m) { const a = d(m[1], l), b = d(m[2], l); if (a !== null || b !== null) return (a ?? m[1]) + ' (' + (b ?? m[2]) + ')' + m[3]; }
  m = /^(.+?)([.…!?:]+)$/.exec(k); if (m) { const r = d(m[1], l); if (r !== null) return r + m[2]; }
  return null; }

let lang = 'en'; try { lang = localStorage.lang || 'en'; } catch {} if (!LANGS[lang]) lang = 'en';
// tr(): translate any text (used for alert / confirm / prompt)
const tr = s => { if (typeof s !== 'string' || lang === 'en') return s; return s.split(/(\n+)/).map(p => /^\n*$/.test(p) ? p : (d(p, lang) ?? p)).join(''); };

const recT = new WeakMap(), recA = new WeakMap(), ATTRS = ['placeholder', 'title', 'aria-label', 'alt'], SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/;
function tNode(n) { if (!n.parentNode || SKIP.test(n.parentNode.nodeName) || (n.parentNode.closest && n.parentNode.closest('[data-i18n-skip]'))) return;
  const cur = n.nodeValue, rec = recT.get(n), en = rec && cur === rec.out ? rec.en : cur; let out = en;
  if (lang !== 'en') { const r = d(en, lang); if (r !== null) out = /^\s*/.exec(en)[0] + r + /\s*$/.exec(en)[0]; }
  if (out !== cur) n.nodeValue = out; recT.set(n, { en, out }); }
function tAttr(el, a) { const v = el.getAttribute(a); if (v === null) return; const all = recA.get(el) || {}, rec = all[a], en = rec && v === rec.out ? rec.en : v; let out = en;
  if (lang !== 'en') { const r = d(en, lang); if (r !== null) out = r; } if (out !== v) el.setAttribute(a, out); all[a] = { en, out }; recA.set(el, all); }
function apply(root) { if (!root) return;
  if (root.nodeType === 3) return tNode(root); if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  // an <option> without a value attribute uses its text as its value, so freeze the English text as the value before translating
  (root.querySelectorAll ? [...root.querySelectorAll('option:not([value])')] : []).concat(root.nodeName === 'OPTION' && !root.hasAttribute('value') ? [root] : []).forEach(o => o.setAttribute('value', o.textContent));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) tNode(n);
  const els = root.querySelectorAll ? [...root.querySelectorAll(ATTRS.map(a => '[' + a + ']').join(','))] : []; if (root.nodeType === 1) els.push(root);
  els.forEach(el => ATTRS.forEach(a => el.hasAttribute && el.hasAttribute(a) && tAttr(el, a))); }

const mo = new MutationObserver(ms => ms.forEach(m => { if (m.type === 'childList') m.addedNodes.forEach(apply); else if (m.type === 'characterData') tNode(m.target); else if (m.type === 'attributes') tAttr(m.target, m.attributeName); }));
function syncSelects() { document.querySelectorAll('select[data-lang]').forEach(s => { s.value = lang; }); }
function set(l, notify = true) { if (!LANGS[l]) l = 'en'; lang = l; try { localStorage.lang = l; } catch {}
  document.documentElement.lang = l; apply(document.documentElement); syncSelects(); if (notify && api.onChange) api.onChange(l); }
const api = { set, get: () => lang, tr, LANGS, onChange: null };
window.I18N = api; window.t = tr;
['alert', 'confirm', 'prompt'].forEach(f => { const o = window[f].bind(window); window[f] = (m, ...a) => o(tr(m), ...a); });
function init() { document.querySelectorAll('select[data-lang]').forEach(s => { s.onchange = () => set(s.value); });
  document.documentElement.lang = lang; apply(document.documentElement); syncSelects();
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
api._d = d; // exposed for tests
})();
