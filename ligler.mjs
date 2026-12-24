// Sonradan eklenen ligler: kod → [kaynaktaki yol, ad, bayrak, X etiketi, tür]. Tür: lig (kendi puan durumu olan), kupa (takımları başka liglerden), bas (basketbol).
// Yeni lig eklemek için buraya satır eklemek ve gecmis.json'a eski maçlarını yazmak (doldur.mjs) yeter.
import {readFileSync,existsSync} from 'node:fs';
export const EK={
uc:['soccer/uefa.europa.conf','Konferans Ligi','🟢','KonferansLigi','kupa'],
eb:['soccer/esp.2','La Liga 2','🇪🇸','LaLiga2','lig'],ib:['soccer/ita.2','Serie B','🇮🇹','SerieB','lig'],db:['soccer/ger.2','2. Bundesliga','🇩🇪','2Bundesliga','lig'],fb:['soccer/fra.2','Ligue 2','🇫🇷','Ligue2','lig'],
lo:['soccer/eng.3','League One','🏴󠁧󠁢󠁥󠁮󠁧󠁿','LeagueOne','lig'],lt:['soccer/eng.4','League Two','🏴󠁧󠁢󠁥󠁮󠁧󠁿','LeagueTwo','lig'],ln:['soccer/eng.5','National League','🏴󠁧󠁢󠁥󠁮󠁧󠁿','NationalLeague','lig'],
nd:['soccer/ned.2','Hollanda 2. Ligi','🇳🇱','KKD','lig'],sk:['soccer/sco.2','İskoçya 2. Ligi','🏴󠁧󠁢󠁳󠁣󠁴󠁿','SPFL','lig'],at:['soccer/aut.1','Avusturya Ligi','🇦🇹','BundesligaAT','lig'],dk:['soccer/den.1','Danimarka Ligi','🇩🇰','Superliga','lig'],se:['soccer/swe.1','İsveç Ligi','🇸🇪','Allsvenskan','lig'],no:['soccer/nor.1','Norveç Ligi','🇳🇴','Eliteserien','lig'],ru:['soccer/rus.1','Rusya Ligi','🇷🇺','RPL','lig'],
us:['soccer/usa.1','MLS','🇺🇸','MLS','lig'],mx:['soccer/mex.1','Meksika Ligi','🇲🇽','LigaMX','lig'],br:['soccer/bra.1','Brezilya Ligi','🇧🇷','Brasileirao','lig'],bb:['soccer/bra.2','Brezilya 2. Ligi','🇧🇷','SerieBBrasil','lig'],ar:['soccer/arg.1','Arjantin Ligi','🇦🇷','LigaProfesional','lig'],cv:['soccer/chi.1','Şili Ligi','🇨🇱','PrimeraChile','lig'],co:['soccer/col.1','Kolombiya Ligi','🇨🇴','LigaBetplay','lig'],pe:['soccer/per.1','Peru Ligi','🇵🇪','Liga1Peru','lig'],uy:['soccer/uru.1','Uruguay Ligi','🇺🇾','PrimeraUruguay','lig'],py:['soccer/par.1','Paraguay Ligi','🇵🇾','PrimeraParaguay','lig'],ec:['soccer/ecu.1','Ekvador Ligi','🇪🇨','LigaPro','lig'],ve:['soccer/ven.1','Venezuela Ligi','🇻🇪','LigaFutve','lig'],bo:['soccer/bol.1','Bolivya Ligi','🇧🇴','PrimeraBolivia','lig'],
cr:['soccer/crc.1','Kosta Rika Ligi','🇨🇷','LigaCR','lig'],gt:['soccer/gua.1','Guatemala Ligi','🇬🇹','LigaGuate','lig'],hn:['soccer/hon.1','Honduras Ligi','🇭🇳','LigaHN','lig'],sv:['soccer/slv.1','El Salvador Ligi','🇸🇻','LigaES','lig'],
jp:['soccer/jpn.1','Japonya Ligi','🇯🇵','JLeague','lig'],cn:['soccer/chn.1','Çin Ligi','🇨🇳','CSL','lig'],au:['soccer/aus.1','Avustralya Ligi','🇦🇺','ALeague','lig'],hi:['soccer/ind.1','Hindistan Ligi','🇮🇳','ISL','lig'],za:['soccer/rsa.1','Güney Afrika Ligi','🇿🇦','PSL','lig'],
kw:['soccer/eng.w.1','İngiltere Kadınlar Ligi','🏴󠁧󠁢󠁥󠁮󠁧󠁿','WSL','lig'],aw:['soccer/aus.w.1','Avustralya Kadınlar Ligi','🇦🇺','ALeagueWomen','lig'],nw:['soccer/usa.nwsl','ABD Kadınlar Ligi','🇺🇸','NWSL','lig'],
li:['soccer/conmebol.libertadores','Libertadores Kupası','🌎','Libertadores','kupa'],su:['soccer/conmebol.sudamericana','Sudamericana Kupası','🌎','Sudamericana','kupa'],as:['soccer/afc.champions','Asya Şampiyonlar Ligi','🌏','ACLElite','kupa'],ka:['soccer/caf.champions','Afrika Şampiyonlar Ligi','🌍','CAFCL','kupa'],cc:['soccer/concacaf.champions','CONCACAF Kupası','🌎','ConcaChampions','kupa'],
fc:['soccer/fra.coupe_de_france','Fransa Kupası','🇫🇷','CoupeDeFrance','kupa'],dp:['soccer/ger.dfb_pokal','Almanya Kupası','🇩🇪','DFBPokal','kupa'],hk:['soccer/ned.cup','Hollanda Kupası','🇳🇱','KNVBBeker','kupa'],tp:['soccer/por.taca.portugal','Portekiz Kupası','🇵🇹','TacaDePortugal','kupa'],
ab:['soccer/arg.2','Arjantin 2. Ligi','🇦🇷','PrimeraNacional','lig'],
ap:['soccer/arg.3','Arjantin 3. Ligi','🇦🇷','PrimeraB','lig'],
me:['soccer/mex.2','Meksika 2. Ligi','🇲🇽','LigaExpansion','lig'],
ul:['soccer/usa.usl.1','ABD 2. Ligi','🇺🇸','USLChampionship','lig'],
uo:['soccer/usa.usl.l1','ABD 3. Ligi','🇺🇸','USLLeagueOne','lig'],
hb:['soccer/ind.2','Hindistan 2. Ligi','🇮🇳','ILeague','lig'],
ew:['soccer/esp.w.1','İspanya Kadınlar Ligi','🇪🇸','LigaF','lig'],
fw:['soccer/fra.w.1','Fransa Kadınlar Ligi','🇫🇷','PremiereLigue','lig'],
hw:['soccer/ned.w.1','Hollanda Kadınlar Ligi','🇳🇱','VrouwenEredivisie','lig'],
mw:['soccer/mex.w.1','Meksika Kadınlar Ligi','🇲🇽','LigaMXFemenil','lig'],
uw:['soccer/usa.w.usl.1','ABD Kadınlar Süper Ligi','🇺🇸','USLSuperLeague','lig'],
cw:['soccer/can.w.nsl','Kanada Kadınlar Ligi','🇨🇦','NSL','lig'],
ac:['soccer/afc.asian.cup','Asya Kupası','🌏','AsianCup2027','kupa'],
mm:['soccer/all','Milli maçlar','🌍','MilliMaç','kupa'],
mg:['soccer/all','Genç milli maçlar','🌍','U21','kupa'],
mk:['soccer/all','Kadın milli maçlar','🌍','KadınMilliMaç','kupa'],
cq:['soccer/uefa.champions_qual','Şampiyonlar Ligi elemeleri','⭐','ŞampiyonlarLigi','kupa'],
uq:['soccer/uefa.europa_qual','Avrupa Ligi elemeleri','🟠','AvrupaLigi','kupa'],
kq:['soccer/uefa.europa.conf_qual','Konferans Ligi elemeleri','🟢','KonferansLigi','kupa'],
dc:['soccer/fifa.cwc','Kulüpler Dünya Kupası','🌍','ClubWorldCup','kupa'],
ss:['soccer/all','Süper kupalar','🏆','SüperKupa','kupa'],
si:['soccer/sco.tennents','İskoçya Kupası','🏴󠁧󠁢󠁳󠁣󠁴󠁿','ScottishCup','kupa'],
sl:['soccer/sco.cis','İskoçya Lig Kupası','🏴󠁧󠁢󠁳󠁣󠁴󠁿','LeagueCup','kupa'],
sm:['soccer/sco.challenge','İskoçya Challenge Kupası','🏴󠁧󠁢󠁳󠁣󠁴󠁿','ChallengeCup','kupa'],
et:['soccer/eng.trophy','EFL Trophy','🏴󠁧󠁢󠁥󠁮󠁧󠁿','EFLTrophy','kupa'],
sp:['soccer/ksa.kings.cup','Suudi Kral Kupası','🇸🇦','KingsCup','kupa'],
bk:['soccer/bra.copa_do_brazil','Brezilya Kupası','🇧🇷','CopaDoBrasil','kupa'],
bp:['soccer/bra.camp.paulista','Paulista (Sao Paulo Ligi)','🇧🇷','Paulistao','kupa'],
bj:['soccer/bra.camp.carioca','Carioca (Rio Ligi)','🇧🇷','Carioca','kupa'],
bg:['soccer/bra.camp.gaucho','Gaucho Ligi','🇧🇷','Gauchao','kupa'],
bm:['soccer/bra.camp.mineiro','Mineiro Ligi','🇧🇷','Mineiro','kupa'],
ak:['soccer/arg.copa','Arjantin Kupası','🇦🇷','CopaArgentina','kupa'],
cs:['soccer/chi.copa_chi','Şili Kupası','🇨🇱','CopaChile','kupa'],
cp:['soccer/col.copa','Kolombiya Kupası','🇨🇴','CopaColombia','kupa'],
bq:['soccer/bol.copa','Bolivya Kupası','🇧🇴','CopaBolivia','kupa'],
uk:['soccer/usa.open','ABD Kupası','🇺🇸','USOpenCup','kupa'],
lc:['soccer/concacaf.leagues.cup','Leagues Cup','🌎','LeaguesCup','kupa'],
oa:['soccer/concacaf.central.american.cup','Orta Amerika Kupası','🌎','CentralAmericanCup','kupa'],
kc:['soccer/caf.confed','Afrika Konfederasyon Kupası','🌍','CAFCC','kupa'],
al:['soccer/afc.cup','Asya Şampiyonlar Ligi 2','🌏','ACLTwo','kupa'],
wc:['soccer/uefa.wchampions','Kadınlar Şampiyonlar Ligi','⭐','UWCL','kupa'],
wu:['soccer/uefa.w.europa','Kadınlar Avrupa Kupası','🟠','UWEC','kupa'],
wf:['soccer/eng.w.fa','Kadınlar FA Cup','🏴󠁧󠁢󠁥󠁮󠁧󠁿','WomensFACup','kupa'],
wl:['soccer/eng.w.league_cup','İngiltere Kadınlar Lig Kupası','🏴󠁧󠁢󠁥󠁮󠁧󠁿','WSLCup','kupa'],
wr:['soccer/esp.copa_de_la_reina','İspanya Kadınlar Kupası','🇪🇸','CopaDeLaReina','kupa'],
po:['soccer/all','Yükselme ve düşme maçları','⚽','Playoff','kupa'],
hz:['soccer/club.friendly','Hazırlık maçları','🤝','HazırlıkMaçı','kupa'],
gl:['basketball/nba-development','NBA G League','🇺🇸','GLeague','bas'],bl:['basketball/nbl','Avustralya Basketbol Ligi','🇦🇺','NBL','bas']};
// kupalarda takımların arandığı ligler (kendi kodu en sonda)
const GA=['br','ar','cv','co','pe','uy','py','ec','ve','bo'];
export const KUPL={uc:['en','es','it','de','fr','nl','pt','be','sc','tr','gr','at','dk','se','no','cl','ue','uc'],li:[...GA,'li'],su:[...GA,'li','su'],as:['sa','jp','cn','au','as'],ka:['za','ka'],cc:['us','mx','cr','gt','hn','sv','cc'],fc:['fr','fb','fc'],dp:['de','db','dp'],hk:['nl','nd','hk'],tp:['pt','tp'],si:['sc','sk','si'],sl:['sc','sk','sl'],sm:['sk','sm'],et:['lo','lt','et'],sp:['sa','sp'],bk:['br','bb','bk'],bp:['br','bb','bp'],bj:['br','bb','bj'],bg:['br','bb','bg'],bm:['br','bb','bm']};
// modelde ligi bilinmeyen takım bu havuza yazılır
export const HAVUZ={fc:'x-fr',dp:'x-de',hk:'x-nl',tp:'x-pt',si:'x-sc',sl:'x-sc',sm:'x-sc',et:'x-en',sp:'x-sa',li:'x-ga',su:'x-ga',ak:'x-ar',cs:'x-cv',cp:'x-co',bq:'x-bo',bk:'x-br',bp:'x-br',bj:'x-br',bg:'x-br',bm:'x-br',uk:'x-us',lc:'x-ka',cc:'x-ka',oa:'x-ka',ka:'x-af',kc:'x-af',as:'x-as',al:'x-as',ac:'x-mm',mm:'x-mm',mg:'x-mg',mk:'x-mk',wc:'x-kd',wu:'x-kd',wf:'x-ki',wl:'x-ki',wr:'x-kt',cq:'x-av',uq:'x-av',kq:'x-av',dc:'x-av',ss:'x-av',po:'x-av'};
// dunya.mjs'in bulduğu ligler: kod → aynı biçim, yolu 'af' (maçları cek.mjs değil dunya.mjs getirir)
export const DUNYA=existsSync('dunya-lig.json')?Object.values(JSON.parse(readFileSync('dunya-lig.json','utf8'))):[];
for(const[k,ad,b,e,t]of DUNYA)EK[k]=['af',ad,b,e,t];export const DK=new Set(DUNYA.map(x=>x[0]));
export const LIGEK=Object.keys(EK).filter(k=>EK[k][4]==='lig'),KUPEK=Object.keys(EK).filter(k=>EK[k][4]==='kupa'),BASEK=Object.keys(EK).filter(k=>EK[k][4]==='bas');
// kaynaktaki lig numarası → kod (günün bütün futbol maçları tek istekte gelir, lig bu numaradan anlaşılır)
export const NO={"620":"bo","630":"br","640":"cv","650":"co","660":"ec","670":"pe","680":"uy","745":"ar","750":"jp","760":"mx","770":"us","783":"li","2391":"ka","3902":"as","3906":"au","3907":"at","3913":"dk","3915":"lo","3916":"lt","3917":"ln","3921":"eb","3926":"fb","3927":"db","3928":"gt","3929":"hn","3931":"ib","3933":"nd","3934":"py","3937":"za","3939":"ru","3940":"sk","3943":"sv","3945":"se","3949":"ve","3952":"fc","3954":"dp","3957":"hk","3960":"no","4005":"cr","4007":"bb","5454":"su","5699":"cc","8097":"kw","8301":"nw","8316":"hi","8376":"cn","18992":"aw","20296":"uc","20922":"tp","3903":"ab","3904":"ap","3932":"me","4002":"ul","19915":"uo","18505":"hb","20956":"ew","20955":"fw","19945":"hw","23541":"mw","23633":"uw","23286":"cw","20219":"ac","606":"mm","786":"mm","787":"mm","788":"mm","789":"mm","790":"mm","792":"mm","2395":"mm","3908":"mm","4004":"mm","3922":"mm","8315":"mm","5662":"mm","5672":"mm","19267":"mm","19778":"mm","23107":"mm","23449":"mm","20220":"mm","8365":"mm","18914":"mm","5693":"mg","20114":"mg","20132":"mg","5694":"mg","5698":"mg","3923":"mk","20649":"mk","23088":"mk","17915":"mk","23537":"mk","18969":"mk","20703":"mk","23523":"mk","21211":"mk","19728":"mk","20571":"mk","19874":"cq","19887":"uq","20221":"kq","5501":"dc","5462":"ss","8101":"ss","8102":"ss","8103":"ss","8357":"ss","8333":"ss","8346":"ss","8364":"ss","19721":"ss","10749":"ss","5329":"ss","19705":"ss","22902":"ss","17893":"ss","19112":"ss","20526":"ss","23348":"ss","18771":"ss","3959":"si","5330":"sl","5331":"sm","18481":"et","22057":"sp","8306":"bk","8207":"bp","2265":"bj","2272":"bg","10872":"bm","8107":"ak","8312":"cs","8313":"cp","23284":"bq","5337":"uk","19425":"lc","22947":"oa","18000":"kc","2466":"al","19483":"wc","24458":"wc","24079":"wu","20226":"wf","23390":"wl","20381":"wr","8304":"po","8305":"po","19871":"po","19968":"po","19989":"po","20116":"po","20133":"po","20134":"po","20159":"po","20186":"po","19834":"hz"};
// eski maçlarında şut bilgisi az olan ligler ve bütün yeni kupalar kaba sayılır
export const KABA=['uy','py','ve','bo','cr','gt','hn','sv',...KUPEK,...DK];
for(const[k,,,,,u]of DUNYA)HAVUZ[k]??='x-'+(u||'av').toLowerCase();
// voleybol (voleybol.mjs): kod → [ad, bayrak, X etiketi, kupa mı]
export const VOL={va:['Sultanlar Ligi','🇹🇷','SultanlarLigi'],vb:['Efeler Ligi','🇹🇷','EfelerLigi'],vc:['İtalya Voleybol Ligi','🇮🇹','SuperLega'],vl:['İtalya Kadınlar Voleybol Ligi','🇮🇹','SerieA1'],vd:['Polonya Voleybol Ligi','🇵🇱','PlusLiga'],vf:['Polonya Kadınlar Voleybol Ligi','🇵🇱','TauronLiga'],vm:['Brezilya Voleybol Ligi','🇧🇷','Superliga'],vn:['Brezilya Kadınlar Voleybol Ligi','🇧🇷','SuperligaFeminina'],vg:['Japonya Voleybol Ligi','🇯🇵','SVLeague'],vh:['Japonya Kadınlar Voleybol Ligi','🇯🇵','SVLeagueWomen'],vi:['Erkek milli voleybol','🌍','Voleybol',1],vj:['Kadın milli voleybol','🌍','FileninSultanları',1]};
export const VOLL=Object.keys(VOL);
// sporlar.mjs'in bulduğu basketbol, hokey ve voleybol ligleri: kod → [ad, bayrak, etiket, spor]. Kupona ve kanala girmezler
export const SPDL=existsSync('spor-lig.json')?JSON.parse(readFileSync('spor-lig.json','utf8')):{},SPO={...Object.fromEntries(Object.values(SPDL).map(([k,...x])=>[k,x])),xu:['UFC','🥊','UFC','mma']},SPD=Object.keys(SPO);KABA.push(...SPD);
