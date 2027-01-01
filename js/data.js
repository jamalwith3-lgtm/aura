/* Aura content. Plain data only. */
var D = window.D = {};
D.levels = [
  {n:'Static', xp:0, o1:'#F1F5F9', o2:'#7C8DB5'},
  {n:'Signal', xp:150, o1:'#7DB4FF', o2:'#1D4ED8'},
  {n:'Current', xp:450, o1:'#5EEAD4', o2:'#0F766E'},
  {n:'Pulse', xp:1000, o1:'#C4B5FD', o2:'#6D28D9'},
  {n:'Aura', xp:2000, o1:'#FDE68A', o2:'#B45309'}
];
/* Fixed rewards, always shown before you start. */
D.xp = {min1:10, cloud1:10, cloud5:20, cloud10:30, sigh:20, ground:10, urge:25, mission:20, missionAwk:40,
  missing:20, burn:10, review:15, slower:5, amor:10, three:5, mirror:5, ego:5, ford:5, walk:5, plan:10, game:5, letter:10, identity:5, day:25, crush:15, cup:5, win:5, loud:5, shield:10};
D.toolNames = {min1:'1-Minute Minimum', cloud1:'Cloud Watching', cloud5:'Cloud Watching', cloud10:'Cloud Watching', sigh:'Cyclic Sighing',
  ground:'5-4-3-2-1 Grounding', urge:'Urge surfed', mission:'Social mission', missionAwk:'Social mission', missing:'Missing her, handled',
  burn:'Released the shame', review:'Evening Review', slower:'Speak 10% Slower', amor:'Amor Fati', three:'3-Second Rule', mirror:'Mirror Rule',
  ego:'Ego Shield check', ford:'F.O.R.D.', walk:'The Walk-Away', plan:'If-then plan', game:'Block game', letter:'Cold-State Letter', identity:'Who am I now?', day:'Full day bonus', crush:'Crush Check', cup:'Attention Cup', win:'Logged a win', loud:'Loud Head', shield:'Phone lockdown'};
/* His Deep Aura Master Blueprint. f: d = Daily, w = When it happens. done: XP tool ids that tick it. */
D.phases = [
  {n:'Phase 1: The Monk Practice', s:'Internal Anchor', items:[
    {id:'cloud', t:'10-Minute Cloud Watching', a:'Anchor: sitting on the floor', f:'d', go:'#/calm/cloud', done:['cloud1','cloud5','cloud10']},
    {id:'ground', t:'The 5-4-3-2-1 Grounding', a:'Panic in public', f:'w', go:'#/calm/ground', done:['ground']}]},
  {n:'Phase 2: School & Social Mastery', s:'External Aura', items:[
    {id:'slower', t:'Speak 10% Slower', a:'Anchor: doorways', f:'d', go:'#/social/card/slower', done:['slower']},
    {id:'amor', t:'Amor Fati (Love the Awkwardness)', a:'Anchor: blushing', f:'w', go:'#/social/card/amor', done:['amor','missionAwk']},
    {id:'three', t:'The 3-Second Rule', a:'An opening appears', f:'w', go:'#/social/card/three', done:['three']},
    {id:'ford', t:'The F.O.R.D. Cheat Code', a:'Mind goes blank', f:'w', go:'#/social/ford', done:['ford']},
    {id:'walk', t:'The Walk-Away (No Interviews)', a:'Dry answers', f:'w', go:'#/social/walk', done:['walk']},
    {id:'mirror', t:'The Mirror Rule', a:'"Mad face" spotted', f:'w', go:'#/social/card/mirror', done:['mirror']}]},
  {n:'Phase 3: Deep Recovery', s:'Rewiring Dopamine & Ego', items:[
    {id:'label', t:'Label the Urge', a:'Say the feeling out loud', f:'w', go:'#/sos', done:['urge']},
    {id:'repair', t:'The 90-Second Dopamine Repair', a:'Anchor: the phone charger', f:'w', go:'#/sos', done:['urge']},
    {id:'shame', t:"Release the Ex's Shame", a:'Daily reminder', f:'d', go:'#/unlearn/burn', done:['burn']}]},
  {n:'Phase 4: Emergency Protocols', s:'Failures & Low Battery Mode', items:[
    {id:'min1', t:'The 1-Minute Minimum', a:'Dead days', f:'w', go:'#/minimum', done:['min1']},
    {id:'seneca', t:'The Seneca Rule', a:'After a flat tire', f:'w', go:'#/reset/tire', done:['plan']},
    {id:'review', t:'The Evening Review', a:'9:00 PM', f:'d', go:'#/review', done:['review']}]}
];
D.feelings = ['lonely','bored','stressed','tired','sad','angry','restless','thinking about her'];
D.places = ['In bed','Bedroom','Bathroom','Living room','School','Out','Other'];
D.halt = ['Hungry','Angry','Lonely','Tired','Bored','Stressed','Other'];
D.whens = ['Morning','Afternoon','Evening','Late night'];
D.thoughts = ['worrying','remembering','planning','judging','wanting'];
D.quotes = [
  ['We suffer more often in imagination than in reality.', 'Seneca, Letters to Lucilius 13'],
  ['See that you never do that again; this time I pardon you.', 'Seneca, On Anger 3.36'],
  ['Some things are within our power, while others are not.', 'Epictetus, Enchiridion 1'],
  ['People are disturbed not by things, but by their opinions about things.', 'Epictetus, Enchiridion 5'],
  ['The impediment to action advances action. What stands in the way becomes the way.', 'Marcus Aurelius, Meditations 5.20'],
  ['If you are distressed by anything external, the pain is not due to the thing itself, but to your estimate of it; and this you have the power to revoke at any moment.', 'Marcus Aurelius, Meditations 8.47'],
  ['My formula for greatness in a human being is amor fati.', 'Nietzsche, Ecce Homo'],
  ["In the beginner's mind there are many possibilities, but in the expert's there are few.", 'Shunryu Suzuki, Zen Mind, Beginner\'s Mind']
];
/* Exposure ladder, easy to hard. lv = difficulty 1-4. */
D.missions = [
  {lv:1, t:'Walk through a doorway and say your next sentence 10% slower.'},
  {lv:1, t:'Make eye contact with someone and give a small nod.'},
  {lv:1, t:'Thank a cashier while making eye contact.'},
  {lv:1, t:'Ask a store employee where something is.'},
  {lv:2, t:'Ask a classmate about homework or the schedule.'},
  {lv:2, t:'Give a guy at school a specific compliment (shoes, a good play).'},
  {lv:2, t:'Ask one follow-up question in any conversation.'},
  {lv:2, t:'Join a group conversation and add one comment.'},
  {lv:3, t:'Speak up once in class.'},
  {lv:3, t:"Pretzel Mode: ask someone about what they're eating, holding, or wearing."},
  {lv:3, t:'Text a friend first (a no-guilt template counts).'},
  {lv:3, t:'Invite a friend to play or hang out.'},
  {lv:3, t:'Hold a calm 2-second pause before answering someone.'},
  {lv:4, t:"Shame-attack: ask a shop for something it obviously doesn't sell, say thanks, and leave."},
  {lv:4, t:'Use F.O.R.D. for a 2-minute conversation with a classmate.'},
  {lv:4, t:'Start a conversation with a girl using F.O.R.D. and the Rule of Two.'}
];
D.ford = [
  {k:'F', n:'Family / Friends', o:'You got siblings?', f:['Older or younger?','Do you actually get along?']},
  {k:'F', n:'Family / Friends', o:'Who do you usually hang with?', f:['How did you meet them?','What do you guys usually do?']},
  {k:'O', n:'Occupation (school)', o:"What's your schedule like this term?", f:["Which one's the worst?",'Why did you pick that one?']},
  {k:'O', n:'Occupation (school)', o:'Which class is the worst?', f:['Is it the teacher or the subject?',"What would you rather be taking?"]},
  {k:'R', n:'Recreation', o:'Is that pretzel actually good?', f:['Where did you get it?',"What's the best thing they have?"], pretzel:true},
  {k:'R', n:'Recreation', o:'What do you do after school?', f:['How did you get into that?','Are you any good?']},
  {k:'D', n:'Dreams (plans)', o:'Any plans for the break?', f:['Going anywhere?',"What's the best part?"]},
  {k:'D', n:'Dreams (plans)', o:'What do you want to do after school?', f:['What got you into that?',"What's the dream version?"]},
  {k:'P', n:'Pretzel Mode', o:"Ask about what's right in front of them: food, a hoodie, a sticker, the game they're playing.", f:['Wait, how did that happen?',"What's that like?"], pretzel:true}
];
D.followups = ['Wait, how did that happen?', "What's that like?", 'Why that one?'];
D.replies = ['yo my bad, just saw this', 'haha facts. long week, catch up tmrw?', "can't rn but I'm down another time",
  'sorry for the late reply, been on low battery', "lol late to this but yes", "all good, what's up?"];
D.planFor = {
  late:'If it\'s after 11 PM, then my phone goes out of arm\'s reach.',
  feed:'If something shows up on my feed, then I close the app and put the phone down.',
  Lonely:'If I feel lonely, then I text one friend before anything else.',
  Bored:'If I\'m bored, then I hit SOS and pick a game with a stop time.',
  Tired:'If I\'m wiped out, then I go to sleep instead of scrolling.',
  Angry:'If I\'m angry, then I drop and do pushups first.',
  Hungry:'If I\'m hungry, then I eat something real first.',
  Stressed:'If I\'m stressed, then I do 5 minutes of cyclic sighing.',
  Other:'If the urge shows up, then I hit SOS before I touch anything else.'
};
/* Quick cards. ev: strong | some | philo | street. why: research card ids. */
D.cards = {
  slower:{t:'Speak 10% Slower', a:'Anchor: doorways', ev:'street', xp:'slower', btn:'Did it today',
    b:['Every time you walk through a doorway, your next sentence comes out 10% slower.', 'Nerves speed you up. Slowing down usually just brings you back to normal speed, and it gives your brain a second to catch up. Slow and steady reads as calm.'], why:['safety']},
  amor:{t:'Amor Fati (Love the Awkwardness)', a:'Anchor: blushing', ev:'philo', xp:'amor', btn:'Log an awkward rep (double XP)',
    b:['Face heating up? That\'s your cue. Say it inside: "Good. I needed that heavy weight practice."', 'Awkward moments are where the rewiring happens. Your brain predicted disaster, you survived, and it learns the prediction was wrong.'], why:['exposure','shameattack']},
  three:{t:'The 3-Second Rule', a:'An opening appears', ev:'street', xp:'three', btn:'Used it today',
    b:['An opening shows up, you move within 3 seconds. Say the first normal thing.', 'Waiting gives your brain time to build a list of reasons not to. The fast rush you feel is adrenaline. It feels huge and does no damage.'], why:['safety']},
  mirror:{t:'The Mirror Rule', a:'"Mad face" spotted', ev:'street', xp:'mirror', btn:'Caught one today',
    b:['That guy with the "mad face"? He\'s probably just as anxious and as lost in his own head as you are.', 'People notice you far less than you think. They\'re busy worrying about how they look.'], why:['spotlight','faces']},
  madface:{t:'Mad Face decoder', a:'Hostile Attribution Bias', ev:'some', xp:'mirror', btn:'Decoded one',
    b:['What a "mad" face usually means: tired, bored, thinking about a test, hungry, resting face, or anxious too.', 'Anxious brains read neutral faces as negative. That\'s a known bias, not a fact about the other person.'], why:['faces','spotlight']},
  ego:{t:'Ego Shield check', a:"The Ego's Hierarchy Trick", ev:'street', xp:'ego', btn:'Shield down',
    b:['Just judged a guy as "weird" or a girl as "chopped"? That\'s the shield going up. It puts you above them so rejection can\'t touch you.', 'Ask: what am I protecting myself from right now?'], why:['safety'], chips:['rejection','looking dumb','being ignored','not being enough']}
};
D.explain = [
  {id:'void', t:'The Void', s:'What you actually lost', b:['You didn\'t lose the love of your life. You lost the thing that covered up the loneliness.', 'Your brain attached to the first person who chose you. You were dating the feeling of being chosen, not the girl herself.', 'Missing her can feel like a craving because it is one: rejection lights up the same reward and craving systems as other cravings.'], why:['rejection','identity']},
  {id:'bond', t:'The Trauma Bond', s:'Familiar Pain', b:['You forgave the cheating more than once because the brain prefers familiar pain over an unfamiliar void.', 'Hot-and-cold treatment builds unusually strong attachment. That\'s how it hooks people, not proof it was love.', 'Her cheating was a reflection of her brokenness, not your worth.'], why:['traumabond']},
  {id:'vigil', t:'Hyper-Vigilance', s:'Why every room feels like a minefield', b:['She was controlling, so your brain learned to scan her face and predict her moods to avoid punishment.', 'It\'s still running that program on everyone, which is why you try to mind-read in every conversation.', 'The fix is reps in safe situations, so your brain sees the danger isn\'t there anymore.'], why:['exposure','faces']},
  {id:'text', t:'The Texting Paradox', s:'Fawning', b:['Replying to her instantly was bomb defusal. A survival move.', 'Now you take days to reply to friends because real friendship takes social energy, and yours is drained.', 'Friends don\'t need bomb defusal. You get a grace period, no guilt.'], why:['fawning']}
];
D.reset = {
  triage:{t:'Dopamine Triage', s:'Fortnite vs. TikTok', b:['Both run on unpredictable rewards, the slot-machine pattern that drives dopamine hardest.', 'On a rough day, Fortnite with a stop time is acceptable triage. A demanding visual game can even take the edge off a craving.', 'TikTok stays closed. The endless scroll is a search-for-novelty loop, and the feed can serve exactly what you\'re avoiding.'], why:['uncertain','tetris','wanting']},
  ave:{t:'The Abstinence Violation Effect', s:'The Flat Tire', b:['One slip, and your brain says "streak\'s ruined, might as well." That thought is what turns a slip into a binge.', 'Patch the one tire and keep driving. Don\'t slash the other three.', 'Being kind to yourself after a slip makes you more likely to improve. Shame does the opposite.'], why:['ave','selfcomp','shame']},
  long:{t:'The Long Game', s:'Replaces the 7-day timeline', b:['The first days can feel rough: tired, foggy, restless. Treat it like being sick. Rest, low expectations.', 'Real change takes weeks to months and comes unevenly. Watch the trend, not single days.', 'One missed day doesn\'t erase a habit you\'re building.'], why:['habit66','wanting']},
  stim:{t:'The Super-Stimulus', s:'Why normal life feels flat', b:['Endless novelty on demand trains your brain\'s "wanting" system hard, so ordinary life can feel flat next to it.', 'Your brain adapted to what you fed it. It can adapt back.'], why:['wanting','brainhabit']}
};
/* Look of each checklist item: icon, color, and the XP it pays (shown up front). */
D.look = {cloud:['calm', '#2DD4BF', '10–30'], ground:['spark', '#2DD4BF', 10], slower:['social', '#60A5FA', 5], amor:['flame', '#F472B6', 10], three:['spark', '#93C5FD', 5],
  ford:['social', '#818CF8', 5], walk:['right', '#93C5FD', 5], mirror:['social', '#A5B4FC', 5], label:['wave', '#A78BFA', 25], repair:['wave', '#8B5CF6', 25],
  shame:['flame', '#A78BFA', 10], min1:['battery', '#FBBF24', 10], seneca:['reset', '#C4B5FD', 10], review:['moon', '#FBBF24', 15]};
D.tile = function(ic, c, cls){ return '<span class="tile' + (cls ? ' ' + cls : '') + '" style="--tc:' + c + '">' + UI.icon(ic) + '</span>'; };
/* Getting attached fast. s: 1 = friendly with most people, 2 = more specific to you. */
D.signals = [
  {id:'hi', t:'Said hi or smiled', s:1}, {id:'laugh', t:'Laughed at my joke', s:1}, {id:'reply', t:'Replied to my message', s:1},
  {id:'nice', t:'Was nice or helped me', s:1}, {id:'first', t:'Started a chat first', s:2}, {id:'again', t:'Came back to talk again', s:2},
  {id:'remember', t:'Remembered something I said', s:2}, {id:'asked', t:'Asked me questions back', s:2}, {id:'plans', t:'Suggested hanging out', s:2}
];
D.sigById = {}; D.signals.forEach(function(x){ D.sigById[x.id] = x; });
D.sources = [
  {id:'brother', t:'My brother', c:'#60A5FA'}, {id:'family', t:'Family', c:'#38BDF8'}, {id:'friend', t:'A friend', c:'#5EEAD4'}, {id:'team', t:'Teammate', c:'#2DD4BF'},
  {id:'teacher', t:'Teacher or coach', c:'#FDE68A'}, {id:'girl', t:'A girl', c:'#F472B6'}, {id:'online', t:'Online friend', c:'#A78BFA'}, {id:'new', t:'Someone new', c:'#FB923C'}
];
D.attach = [
  {id:'rare', t:'Rare feels huge', s:'Scarcity', b:['When something is rare, your brain rates it as worth more. The same cookies got rated better from a nearly empty jar than from a full one.', 'If you barely get attention, one girl\'s attention feels like a lot. That\'s the math of scarcity, not proof she\'s the one.', 'The fix is more sources of attention, not more of her. That\'s the Attention Cup.'], why:['scarcity', 'lonely']},
  {id:'back', t:'Her attention turns into your liking', s:'Reciprocal liking', b:['People tend to like whoever seems to like them. It\'s one of the most reliable findings about attraction.', 'So when she\'s nice to you, your brain starts liking her back fast, sometimes before you really know her.', 'Ask yourself: do I like her, or how she made me feel?'], why:['reciprocal']},
  {id:'unsure', t:'Not knowing keeps you hooked', s:'Uncertainty', b:['People who didn\'t know whether someone liked them thought about that person the most, and ended up the most attracted.', 'The "does she or doesn\'t she" loop feels like love. A lot of it is just uncertainty.', 'The cure is more data: a few more real conversations, or a respectful low-stakes invite.'], why:['uncertainty', 'limerence']},
  {id:'flirt', t:'Friendly isn\'t the same as interested', s:'Hard to read', b:['Guys tend to read more interest into a girl\'s friendliness than she meant. It\'s a known bias.', 'Flirting is hard to read for everyone. People are better at spotting when it isn\'t happening than when it is.', 'One smile can\'t tell you much. A pattern over a few weeks can. Use the Crush Check.'], why:['overperceive', 'flirtdetect']},
  {id:'fast', t:'Why you attach so fast', s:'The Void again', b:['With your ex, being chosen felt like everything. That\'s The Void: you were dating the feeling, not the girl.', 'People with an anxious attachment style feel love as all-consuming: obsessing, needing it returned, big highs and lows. It\'s a pattern you learned, not who you are.', 'Patterns shift with reps: a fuller cup, real friendships, and getting to know someone slowly.'], why:['attachstyle', 'identity']}
];
/* Real-life reps logged after the fact (Log a Win). */
D.wins = [
  {id:'went', t:'Went out instead of staying in', ic:'today', c:'#FBBF24'}, {id:'danced', t:'Danced or joined the fun', ic:'spark', c:'#F472B6'},
  {id:'eye', t:'Made eye contact', ic:'social', c:'#60A5FA'}, {id:'hi', t:'Said hi first', ic:'social', c:'#38BDF8'},
  {id:'talk', t:'Talked with someone', ic:'social', c:'#5EEAD4'}, {id:'new', t:'Talked to someone new', ic:'plus', c:'#2DD4BF'},
  {id:'laugh', t:'Made someone laugh', ic:'spark', c:'#FDE68A'}, {id:'urge', t:'Felt like talking to a girl', ic:'heart', c:'#F9A8D4'},
  {id:'girl', t:'Actually talked to a girl', ic:'heart', c:'#F472B6'}, {id:'stayed', t:'Stayed when I wanted to leave', ic:'check', c:'#A78BFA'},
  {id:'outward', t:'Got out of my head for a bit', ic:'calm', c:'#818CF8'}, {id:'slow', t:'Spoke slow and calm', ic:'wave', c:'#93C5FD'}
];
D.winById = {}; D.wins.forEach(function(w){ D.winById[w.id] = w; });
D.cards.loud = {t:'Loud Head', a:'Your head won\'t stop talking', ev:'strong', xp:'loud', btn:'Got out of my head',
  b:['A head that narrates everything while you talk is called self-focused attention. It\'s the engine of social anxiety, not proof you\'re an introvert.',
     'Flip the spotlight outward. Notice 3 things about them: what they just said, their face, something they\'re holding. When you catch yourself narrating, go back to them.',
     'Introvert means you recharge alone. Social anxiety means you fear judgment. If you have fun once you get out of your head, the problem was the loud head, not who you are.'], why:['selffocus', 'safety']};
/* SOS: what's happening right now. Neutral words only. */
D.sit = [
  {id:'feed', t:'Scrolling and something showed up', s:'X, Reddit, TikTok, anywhere', ic:'wave', c:'#F472B6'},
  {id:'mid', t:'Already started', s:'It\'s not too late to stop', ic:'reset', c:'#FB923C'},
  {id:'urge', t:'The urge hit out of nowhere', s:'No trigger, just the pull', ic:'flame', c:'#A78BFA'},
  {id:'bed', t:'In bed, can\'t sleep', s:'Late night, phone in hand', ic:'moon', c:'#818CF8'},
  {id:'mood', t:'Bored, lonely or stressed', s:'Looking for a quick escape', ic:'calm', c:'#38BDF8'},
  {id:'her', t:'Thinking about her', s:'The ex pull', ic:'heart', c:'#F9A8D4'}
];
D.sitById = {}; D.sit.forEach(function(x){ D.sitById[x.id] = x; });
D.first = {
  feed:{t:'Close the app. Right now.', b:['Close it. Don\'t scroll back to find it.', 'Phone face down, or better, out of reach.', 'Say it out loud: "Feed trap. Not today."'], btn:'Closed it'},
  mid:{t:'You can still stop. That\'s the whole win.', b:['Close whatever is on the screen first.', 'Stand up and turn the light on.', 'Leave the room for 2 minutes. Water, bathroom, anything.'], note:'Stopping partway counts as an urge surfed. If you don\'t stop, it\'s a flat tire, not the end.', btn:'Closed it'},
  urge:{t:'Urges are normal. You don\'t have to act on this one.', b:['Get the phone out of your hand.', 'Sit up or stand up. Change your position.', 'It rises, peaks, and falls. You just ride it.'], note:'Having urges at your age is normal. You\'re training out the autopilot, not your body.', btn:'Next'},
  bed:{t:'Late night is the trap. Make the phone hard to reach.', b:['Put the phone on the floor, across the room if you can.', 'Too tired to get up? Screen down and out of arm\'s reach still works.', 'Breathe to sleep instead of scrolling.'], btn:'Next', alt:['#/calm/sigh/night', 'Breathe to sleep']},
  mood:{t:'Your brain wants an escape, not this.', b:['Name the feeling on the next screen.', 'Then pick an escape that doesn\'t cost you: a game, music, a friend.'], btn:'Next'},
  her:{t:'The pull is a craving. It passes.', b:['Missing her lights up the same craving system.', 'Use Missing her, or ride it out here.'], btn:'Ride it out here', alt:['#/unlearn/missing', 'Open Missing her']}
};
/* SOS moves, from no effort to full effort. */
D.moves = [
  {id:'lazy', t:'Stay in bed and breathe', s:'Don\'t move. 90 seconds of slow breathing', e:0, ic:'calm', c:'#818CF8'},
  {id:'game', t:'Block Drop', s:'3 minutes. Keeps your eyes busy', e:1, ic:'spark', c:'#A78BFA'},
  {id:'text', t:'Text someone', s:'Anyone. A meme counts', e:1, ic:'social', c:'#60A5FA'},
  {id:'out', t:'Leave the room', s:'2 minutes. Leave the phone behind', e:2, ic:'right', c:'#5EEAD4'},
  {id:'cold', t:'Cold water on your face', s:'30 seconds. Slows your heart', e:2, ic:'wave', c:'#38BDF8'},
  {id:'push', t:'Pushups', s:'90 seconds, as many as you can', e:3, ic:'flame', c:'#FB923C'}
];
D.moveById = {}; D.moves.forEach(function(x){ D.moveById[x.id] = x; });
D.nrg = [['No effort', '#5EEAD4'], ['Low effort', '#60A5FA'], ['Some effort', '#FBBF24'], ['Full effort', '#FB923C']];
D.apps = ['X', 'Reddit', 'TikTok', 'Instagram', 'Snapchat', 'Browser', 'Nothing'];
D.texts = ['yo what you doing', 'send me a meme', 'wanna play later?', 'bro I\'m bored, talk to me'];
/* Phone lockdown: make the trap harder to reach. ev: street = useful, not formally tested. */
D.shield = {
  ios:[
    {id:'adult', t:'Block adult websites', h:'Settings > Screen Time > Content & Privacy Restrictions (turn on) > App Store, Media, Web & Games > Web Content > Limit Adult Websites.'},
    {id:'xsens', t:'Hide sensitive media on X', h:'X > Settings and privacy > Privacy and safety > Content you see > turn off "Display media that may contain sensitive content".'},
    {id:'reddit', t:'Turn off mature content on Reddit', h:'Reddit > your profile icon > Settings > turn off "Show mature content (I\'m over 18)". Keep "Blur mature images" on, and mute the communities that get you.'},
    {id:'down', t:'Downtime at night', h:'Settings > Screen Time > Downtime > Scheduled, 11 PM to 7 AM. Leave only Phone and Messages allowed.'},
    {id:'limit', t:'30-minute limit on X and TikTok', h:'Settings > Screen Time > App Limits > Add Limit > pick X and TikTok > 30 min.'},
    {id:'gray', t:'Gray screen in one click', h:'Settings > Accessibility > Accessibility Shortcut > Color Filters. Triple-click the side button and the screen turns gray. A gray feed is boring.'},
    {id:'charger', t:'Move the charger out of arm\'s reach', h:'Can\'t leave the phone outside the room? Plug the charger in across the room, so grabbing it means getting up. Your Memory Anchor, upgraded.'},
    {id:'code', t:'Use a Screen Time code you won\'t remember', h:'Settings > Screen Time > Lock Screen Time Settings. Type random digits, write them on paper, and put the paper somewhere annoying.'}
  ],
  android:[
    {id:'dns', t:'Block adult websites', h:'Settings > search "Private DNS" > Private DNS provider hostname > type family.cloudflare-dns.com > Save. It blocks adult sites on the whole phone.'},
    {id:'xsens', t:'Hide sensitive media on X', h:'X > Settings and privacy > Privacy and safety > Content you see > turn off "Display media that may contain sensitive content".'},
    {id:'reddit', t:'Turn off mature content on Reddit', h:'Reddit > your profile icon > Settings > turn off "Show mature content (I\'m over 18)". Keep "Blur mature images" on, and mute the communities that get you.'},
    {id:'down', t:'Bedtime mode at night', h:'Settings > Digital Wellbeing > Bedtime mode > 11 PM to 7 AM, with grayscale and Do Not Disturb on.'},
    {id:'limit', t:'30-minute timer on X and TikTok', h:'Settings > Digital Wellbeing > Dashboard > X, then TikTok > App timer > 30 min.'},
    {id:'charger', t:'Move the charger out of arm\'s reach', h:'Can\'t leave the phone outside the room? Plug the charger in across the room, so grabbing it means getting up. Your Memory Anchor, upgraded.'},
    {id:'code', t:'Lock it with a code you won\'t remember', h:'Set a Digital Wellbeing or app-lock PIN of random digits. Write it on paper and put the paper somewhere annoying.'}
  ]
};
