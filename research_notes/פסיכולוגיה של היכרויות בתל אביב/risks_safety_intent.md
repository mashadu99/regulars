# Risks, Safety and Intent Signaling in Social Apps with Hidden or Ambiguous Romantic Intent

Context: "Regulars" (Tel Aviv): users see other regulars at the same cafe, mutual-yes match, then chat. The founder wants romance as the real draw under a social framing. Note: the project's own CLAUDE.md product rule currently says "Friendship, never dating" - the new direction conflicts with that written rule and should be decided explicitly.

## 1. Evidence of mismatched intent on friend/social apps, and reactions to feeling "tricked"

### Takeaway
There is no rigorous study measuring how often romantic intent shows up on friendship apps; the evidence is policy text and anecdote. But the strongest signal is that the market leader (Bumble) formally classifies romantic pursuit inside its friend mode as sexual harassment, and users who meet a "friend" who turns out to want a date describe it as being tricked. A covert-romance design runs directly into that.

### Cited Findings
- Bumble's guidelines treat using Bumble BFF/Bizz to intentionally seek romantic or sexual relationships as sexual harassment; a BFF/Bizz match who messages in a way that could be read as romantic or sexual violates the guidelines — [Bumble guidelines: sexual harassment](https://bumble.com/guidelines/sexual-harassment); [Bumble: what sexual harassment looks like](https://bumble.com/the-buzz/bumble-sexual-harassment-policy)
- Bumble says its friendship mode "is for finding platonic relationships only" and directs romance to Date mode; BFF launched because women were already using the dating app to find friends — [Digital Trends](https://www.digitaltrends.com/phones/bumble-bff-mode/)
- Viral TikTok: a woman was "tricked" into an actual date with another woman she met on Bumble BFF; commenters shared similar experiences, including a couple looking for a "third" approaching via BFF. Daily Dot notes many friendship apps "don't seem to acknowledge that women who use the app might be looking for something more" — [Daily Dot](https://dailydot.com/bumble-bff-accidental-date)
- Common BFF complaints also include one-sided planning effort, dry conversations, and a drift toward romance rather than platonic connection — [Daily Dot (BFF stood up)](https://dailydot.com/bumble-bff-date-gets-stood-up)
- Intent mismatch exists even on explicit dating apps: in a study of ~1,400 Tinder users, about half said they were not interested in actually finding dates (Tinder disputed the answer options) — [NBC News](https://www.nbcnews.com/pop-culture/lifestyle/many-online-daters-arent-seeking-actual-dates-rcna94163)
- Tinder's own "Green Flags" survey (8,000 people aged 18-34, commercially interested source) reports 68% of singles want a relationship, much higher than users perceive — [Yahoo summary](https://malaysia.news.yahoo.com/allow-us-unpack-most-jaw-195800993.html)
- Small Hinge profile analysis (120 profiles, researcher-selected): 22% of female vs 14% of male profiles signaled long-term intent — [UCLA Language in Life](https://languagedlife.ucla.edu/?p=2995)
- Academic work on friendship apps is thin: a Swedish thesis (12 interviews, women-only app GoFrendly) and an Austrian mixed-methods thesis on Bumble BFF; neither measures romantic ambiguity directly — [GUPEA thesis](https://gupea.ub.gu.se/server/api/core/bitstreams/06423925-0903-4478-acdc-3da9d4c4e245/content); [Univie thesis](https://utheses-gateway.univie.ac.at/api/document/get/file/71966)

### Inferences
- If the app is presented as "social/friends" but men are using it as dating, women who came for friendship will experience romantic approaches as the "tricked" or harassment scenario Bumble explicitly bans. That is the main reputational risk: one viral "this friend app is a creep app" story can define the brand.
- The safe version of "romance under a social cover" is not hidden intent but optional, private intent: low-stigma public framing, plus an honest intent signal that is only revealed when it is mutual (see section 3).
- Ambiguity cuts both ways: it lowers download stigma (the founder's goal) but raises the cost of misreads for the person receiving advances, usually women.

### Gaps
- No peer-reviewed study quantifying unwanted romantic advances on friendship apps (Bumble BFF, Hey! VINA, Meetup) was found.
- No data found on Instagram DM cold-approach norms (how awkward it is, how often it is unwanted). This is a gap for the founder's "Instagram but easier to approach" thesis.
- No Israel-specific data on intent mismatch.

## 2. Safety of place-based discovery (recurring cafe = predictable location)

### Takeaway
Every major location-based social product has leaked location in some way, and the attack is usually not GPS hacking but inference from repeated patterns or distance filters. "Who is a regular at this cafe" is by design a predictable-location signal, closer to the infamous Girls Around Me (2012) than to Hinge. The design must treat venue-membership as sensitive data.

### Cited Findings
- Girls Around Me (2012) combined public Foursquare check-ins with Facebook profiles to show "nearby girls" at venues; Foursquare cut its API access for "aggregating information across venues" and the app left the App Store after outcry — [The Next Web](https://thenextweb.com/news/foursquare-bans-creepy-app-girls-around-me-for-api-violation); [PCWorld](https://www.pcworld.com/article/469607/girls_around_me_shows_a_dark_side_of_social_networks.html); [Justia Verdict](https://verdict.justia.com/2012/04/10/stalker-apps)
- KU Leuven 2024 study of six dating apps: "oracle trilateration" via distance filters could locate users of several apps (incl. Bumble, Hinge) to ~2 meters; affected vendors changed how distance filters work. Grindr was susceptible to exact-distance trilateration, to about 111 m due to rounding; Happn to rounded-distance trilateration (Happn says an extra safeguard defeats it) — [TechCrunch](https://techcrunch.com/2024/07/31/bumble-and-hinge-allowed-stalkers-to-pinpoint-users-locations-down-to-2-meters-researchers-say); [Engadget](https://www.engadget.com/belgian-researchers-found-a-huge-privacy-hole-in-six-dating-apps-223227855.html)
- Trilateration against Grindr was reportedly first reported in 2014; a 2016 paper documents location attacks on dating apps; Pen Test Partners in 2019 could still pinpoint test accounts "down to a house or building" — [arXiv 1604.07850](https://arxiv.org/pdf/1604.07850); [Pen Test Partners](https://pentestpartners.com/?p=16560)
- Strava heatmap: NC State researchers (2023) identified home addresses of some active users from aggregated public heatmap data, confirmed with voter records; flagged as especially problematic for people concerned about stalkers. Strava added an opt-out and privacy zones around start/end points — [NC State](https://news.ncsu.edu/?p=573544); [Malwarebytes](https://www.malwarebytes.com/pl/blog/news/2023/06/strava-heatmap-loophole-may-reveal-users-home-addresses); [ConPro'23 paper](https://conpro23.ieee-security.org/papers/childs-conpro23.pdf); [Tom's Guide](https://www.tomsguide.com/wellness/fitness/how-to-adjust-your-strava-privacy-settings)
- Future of Privacy Forum on aggregated location datasets: release of "harmless" aggregates can reveal sensitive individual patterns — [FPF](https://fpf.org/2018/01/31/if-you-cant-take-the-heat-map-benefits-risks-of-releasing-location-datasets/)
- Under Israel's Amendment 13, location data is listed among "highly sensitive" data categories (Pearl Cohen); Goldfarb reads it more narrowly as location data that may indicate other especially sensitive information — [Pearl Cohen](https://www.pearlcohen.com/?p=15538); [Goldfarb](https://www.goldfarb.com/amendment-13-to-the-israeli-privacy-protection-law/)

### Inferences (design patterns for Regulars, near-zero budget)
- Never show "who is at the cafe now". Show "regulars of this cafe" with no live presence, no last-seen time, no visit times or days. Real-time + venue = live stalking tool.
- Delay and blur: if any time signal is used, make it coarse (e.g. "regular in the mornings" at most) and delayed by days. Never show visit history.
- Self-declared regular status rather than GPS-detected check-ins avoids storing continuous location at all (also simplifies Amendment 13 and Apple 5.1.5 compliance). If GPS verification is used, verify once on-device and store only "verified regular at X", not coordinates.
- Let users hide their regular status at a given cafe, from specific people, or entirely (an "incognito / only people I like can see me" mode, similar to Hinge/Bumble incognito-style features).
- Profiles visible only after mutual yes, or limit what non-matches see (first name, photo, no surname, no workplace, no Instagram handle) to block cross-platform identity aggregation (the Girls Around Me failure).
- Rate-limit browsing across many cafes and flag accounts that browse one person's cafes, to blunt "follow her through her cafes" behavior.
- Do not expose any distance number; venue is already the location, so no distance feature is needed.

### Gaps
- No usable source found on Snap Map incidents in this pass; treat Snap Map as an unresearched example.
- No research found specifically on venue-based (as opposed to GPS-radius) dating/social discovery risk, e.g. Happn's "crossed paths" model in detail.
- No Israeli incident data on app-facilitated stalking.

## 3. Intent-signaling patterns: what reduces stigma while keeping honesty

### Takeaway
The best-established pattern is a separate or private intent signal revealed only on mutual interest: Facebook Dating's Secret Crush (reveal only if both add each other), Bumble's separate modes, and Hinge/Tinder intent fields. Evidence on stigma reduction is mostly company messaging, not independent research.

### Cited Findings
- Facebook Dating "Secret Crush" (2019): pick up to nine Facebook friends/Instagram followers you are romantically interested in; a match is revealed only if both list each other; your crush list is never shown otherwise — [Meta newsroom](https://about.fb.com/news/2019/09/facebook-dating); [MIT Technology Review](https://www.technologyreview.com/2019/05/01/135535/facebook-wants-to-know-which-of-your-friends-you-have-a-secret-crush-on/); [TechCrunch](https://techcrunch.com/2019/09/05/facebook-dating-launches-in-the-u-s-adds-instagram-integration)
- Facebook Dating does not show your Facebook friends as potential matches by default — [Quartz](https://qz.com/1702889/facebook-and-instagram-will-know-your-secret-crush-as-part-of-new-dating-service)
- Bumble separates Date, BFF and Bizz modes and polices romance in BFF; intent is signaled by mode — [Bumble guidelines](https://bumble.com/guidelines/sexual-harassment)
- Bumble's Opening Moves (2024): women can pre-set a prompt question matches answer, and later men could message first, with women having 24 hours to decide; framed by Bumble as reducing fatigue, not safety. 46% of women in a cited survey wanted more ways to start conversations — [NPR](https://npr.org/2024/05/06/1249296671/bumble-dating-apps-women-opening-moves); [TechCrunch](https://techcrunch.com/2024/04/30/bumbles-opening-move-feature-takes-the-pressure-off-women-to-come-up-with-a-new-message-every-time/); [KTVU](https://www.ktvu.com/news/bumble-dating-app-women-first-move-opening-moves); [Fortune](https://dc.fortune.com/2024/05/01/bumble-changes-dating-app-women-make-first-opening-move)

### Inferences
- Recommended model for Regulars: a dual-intent mutual reveal. Each user privately marks, per person, "coffee friend" or "open to more". Only when both chose the same (or both chose "open to more") is it revealed. A one-sided "open to more" is never shown. This keeps the low-stigma public framing ("I'm on a cafe community app") while avoiding the "friend who turned out to be hitting on me" problem, because romance only surfaces when it is mutual.
- Optionally a profile-level setting "friends only" that hides the "open to more" option toward that user entirely, so women who want pure friendship are protected by design.
- Opening Moves-style prompts tied to the cafe ("Your usual order?") lower the awkwardness of the first message, which is the founder's core "Instagram is awkward" pain.
- This fits Apple 4.3(b) (section 5): a cafe-community app with mutual intent reveal is more defensibly "meaningfully different" than a generic dating app.

### Gaps
- No independent study found on whether separate modes or mutual-reveal reduce stigma of downloading. No outcome data on Secret Crush usage was found, and its current availability was not confirmed.
- No sourced detail gathered on Hinge's "dating intentions" field outcomes; Hinge published no stats that were found.

## 4. Women's safety patterns: what exists and what worked

### Takeaway
Harassment on dating apps is common and concentrated on young women. The patterns with any reported outcome data are nudges before sending ("Are You Sure?"), check-ins after receiving ("Does This Bother You?"), and liveness/face verification; all outcome numbers are company-reported. Block/report and published rules are also app-store requirements, not optional.

### Cited Findings
- Pew (2023): 56% of US women under 50 who used dating apps were sent unwanted sexually explicit messages or images; 43% experienced continued unwanted contact after saying no; 37% offensive name-calling; 11% physical threats. Women's negative experiences rose 7 points vs 2019 — [Pew 2023](https://www.pewresearch.org/internet/2023/02/02/the-experiences-of-u-s-online-daters/)
- Pew (2020, 2019 data): 6 in 10 women under 35 who used dating apps said someone kept contacting them after they said they were not interested (vs 27% of men); 36% of women who online-dated think these platforms are not safe (vs 22% of men) — [Pew 2020](https://www.pewresearch.org/short-reads/2020/03/06/young-women-often-face-sexual-harassment-online-including-on-dating-sites-and-apps/)
- Tinder "Are You Sure?" cut inappropriate language in sent messages by more than 10% in early testing; recipients shown "Does This Bother You?" reported 46% more inappropriate messages (company data) — [Match Group](https://mtch.com/?p=1691); [Axios](https://www.axios.com/2021/05/20/tinder-offensive-messages)
- Match Group later said 500M+ messages were edited or deleted after the prompt fired, and on Plenty of Fish the prompt triggered 84% less over time (company data) — [Match Group](https://mtch.com/?p=1332)
- Hinge uses "Did This Bother You" check-ins and "Are You Sure" before sending; also "Hidden Words" to filter words from incoming messages — [Hinge help](https://help.hinge.co/hc/en-us/articles/47313953563411-What-is-Did-This-Bother-You); [Cybernews](https://cybernews.com/news/hinge-hidden-words-feature/)
- Tinder Face Check (video-selfie liveness + match to profile photos), mandatory for new users in several countries and California, expanding in the US from Oct 2025; Tinder claims >60% less exposure to bad actors and >40% fewer reports of harmful/deceptive behavior where deployed (company data). Selfie video deleted, an encrypted face map kept — [Match Group Oct 2025](https://mtch.com/?p=3758); [Tinder FAQ](https://policies.tinder.com/faq-mandatory-liveness-check/intl); [Bitdefender](https://www.bitdefender.com/en-us/blog/hotforsecurity/tinder-face-check-us-states-what-it-means-for-you)
- Tinder integrated Noonlight (discreet emergency trigger) in 2020; current status not confirmed. Match's background-check partner Garbo ended its partnership — [Good Morning America](https://www.goodmorningamerica.com/news/story/tinder-adding-panic-button-app-dating-emergencies-cracks-68478925); [TechCrunch](https://techcrunch.com/?p=2584559)
- Bumble uses "Private Detector" to blur unsolicited lewd images, and ML for scams/spam — [AOL](https://www.aol.com/dating-app-bumble-unveils-features-133020625.html)

### Inferences (low-budget priority list)
1. Mutual-yes before any message (already planned) - the single biggest harassment reducer, since unsolicited contact is impossible.
2. One-tap block + report on every profile and chat, with block hiding you from that person everywhere including cafe regular lists. Required by both app stores anyway.
3. "Unmatch ends it": after unmatch/block, the other person can never see you again at any cafe (prevents the 43%/60% "continued contact after no" pattern).
4. Text-only chat at first; no images from non-mutual-intent matches, or blur incoming images (Bumble Private Detector model). Free option: just disable image sending early on.
5. Simple "Are you sure?" with a small word list client-side; a "Did this bother you?" prompt to the recipient. Cheap to build, company data suggests real effect.
6. Verification: a free version is a manual selfie-pose check by the founder at small scale; paid liveness vendors cost money. Show a "verified" badge, optionally let women filter to verified-only.
7. Women-first messaging or Opening Moves prompts as an option, not necessarily mandatory.
8. First meeting is in the cafe itself (public, familiar place) - a natural safety feature; add a "share my date details with a friend" link rather than paying for an emergency integration.

### Gaps
- No independent (non-company) evaluation of any of these features was found.
- No Israeli survey on dating-app harassment was found; Ofcom data was not retrieved in this pass.
- Noonlight's current status with Tinder unconfirmed.

## 5. Legal and policy context: Israel and app stores

### Takeaway
Amendment 13 to Israel's Protection of Privacy Law (in force 14 August 2025) raises fines, adds regulator powers, and treats location and sexual-orientation-type data as "highly sensitive". Israel's sexual harassment law already covers repeated sexual propositions after someone showed disinterest, including online. Apple's guidelines require UGC safety tools and will reject new dating apps that are not "meaningfully different"; Google requires dating apps to restrict minors.

### Cited Findings
- Amendment 13 entered into force 14 August 2025 — [IAPP](https://iapp.org/news/a/israel-marks-a-new-era-in-privacy-law-amendment-13-ushers-in-sweeping-reform); [Library of Congress](https://www.loc.gov/item/global-legal-monitor/2025-11-17/israel-amendment-to-privacy-protection-law-goes-into-effect/)
- The regulator (PPA) gains power to impose fines, suspend processing, run criminal investigations; fines can reach millions of shekels with multipliers for large or sensitive databases — [IAPP](https://iapp.org/news/a/israel-marks-a-new-era-in-privacy-law-amendment-13-ushers-in-sweeping-reform)
- Courts may award exemplary damages up to NIS 10,000 without proof of harm — [Library of Congress](https://www.loc.gov/item/global-legal-monitor/2025-11-17/israel-amendment-to-privacy-protection-law-goes-into-effect/)
- "Highly sensitive data" includes intimate/private affairs, sexual orientation, medical, genetic, biometric data, personality assessments, and location and traffic data (firms differ in translation and scope) — [Herzog](https://herzoglaw.co.il/en/?p=62239); [Pearl Cohen](https://www.pearlcohen.com/?p=15538); [Goldfarb](https://www.goldfarb.com/amendment-13-to-the-israeli-privacy-protection-law/); [DLA Piper](https://www.dlapiperdataprotection.com/?c=IL)
- Database registration narrowed; DPO mandatory for certain controllers/processors (thresholds not confirmed here) — [Linklaters](https://www.linklaters.com/insights/data-protected/data-protected---israel); [Baker McKenzie](https://resourcehub.bakermckenzie.com/en/resources/global-data-and-cyber-handbook/emea/israel/topics/dpos-and-notification-requirements)
- IDI critique of what Amendment 13 still fails to cover — [IDI (PDF)](https://www.idi.org.il/media/30906/reforming-privacy-law-in-israel-assessing-amendment-13-and-what-it-still-fails-to-cover.pdf)
- Prevention of Sexual Harassment Law 1998: repeated propositions of a sexual nature to a person who has shown the harasser they are not interested constitute sexual harassment; the law was extended to non-consensual distribution of sexual images; Israel applies offline provisions to online conduct — [ICJ English translation](https://icj.org/wp-content/uploads/2013/05/Israel-Prevention-of-Sexual-Harassment-Law-5758-1998-eng.pdf); [UN Women](https://data.unwomen.org/global-database-on-violence-against-women/country-profile/Israel/measures/Law%20for%20the%20Prevention%20of%20Sexual%20Harassment); [Council of Europe](https://www.coe.int/web/cyberviolence/-/israel-offline-provisions-for-online-cases)
- Apple 1.2: apps with user content must have filtering of objectionable material, reporting with timely responses, user blocking, and published contact info — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Apple 4.3(b): dating is listed as a saturated category; Apple "will not accept new submissions unless they offer a meaningfully different or improved experience" — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Apple 1.1.4 rejects "hookup" apps that may include pornography or facilitate prostitution; 1.2 also flags "hot-or-not" objectification and random/anonymous chat — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Apple 5.1.5: location only when directly relevant, with notice and consent; 5.1.1: privacy policy, consent withdrawal, data minimization — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Apple also strengthened 1.2 against non-consensual intimate imagery (incl. AI-generated) — [Apple developer news](https://developer.apple.com/news/?id=vvzx6cul)
- Google Play: dating/matchmaking apps must use "Restrict Minor Access" in Play Console; easily circumvented age gates may not be reasonable; apps with incidental dating features must age-gate those features; social and dating apps must meet Child Safety Standards (publicly prohibit CSAE); UGC apps need terms acceptance, in-app reporting and blocking — [Google Play age-restricted policy](https://support.google.com/googleplay/android-developer/answer/16838200); [Google Play UGC policy](https://support.google.com/googleplay/android-developer/answer/9876937); [Child Safety Standards](https://support.google.com/googleplay/android-developer/answer/14747720?hl=en)

### Inferences
- Storing "user X is a regular at cafe Y at these times" is likely location data under Amendment 13's highly sensitive category; minimizing to self-declared, coarse regular status reduces legal exposure and the need for heavier obligations.
- The "open to more" flag reveals romantic interest and possibly sexual orientation (who you are open to); treat it as highly sensitive: store minimal, never expose one-sided, include in privacy policy, allow deletion.
- The harassment law's "repeated propositions after disinterest" maps directly onto the product: enforce "one no = no further contact" technically (unmatch/block that is permanent and cafe-wide).
- App-store positioning: a social/community framing with romantic mutual reveal is likely to pass 4.3(b) more easily than a "me-too dating app", but if Google judges dating as a core feature, the app must restrict minors (18+), which matches the founder's 18-45 target anyway. Make the app 18+ with a declared birthdate at minimum.
- Category choice matters: listing as "Social Networking" while marketing romance could be seen as a bait-and-switch by reviewers if store metadata hides dating features; store descriptions should honestly mention meeting people for friendship or more.

### Gaps
- Exact Hebrew-text definitions in Amendment 13 and DPO thresholds were not verified from the primary statute.
- No source retrieved on Israeli legal minimum age for dating/social apps or on age of digital consent under Israeli law; needs Israeli counsel or PPA guidance.
- Apple's current age-assurance requirements (2025-2026) were not visible in the fetched text.
- Whether an app with social framing plus romantic reveal is classified as "dating" by Google Play is unknown; requires checking the policy's definition or submitting.
