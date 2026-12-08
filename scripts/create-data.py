import json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
screens=[]
def screen(id,time,app,title,description,rows):
    file=next((root/'input_screenshots/20261208').glob('*'+time+'*'))
    regions=[]
    for i,line in enumerate(rows.strip().splitlines()):
        zh,py,en,box,*note=line.split('|')
        regions.append(dict(id=f'{id}-{i}',key=zh+'::'+en,zh=zh,pinyin=py,en=en,box=list(map(float,box.split(','))),note=note[0] if note else '',action=True))
    screens.append(dict(id=id,file=file.name,app=app,title=title,description=description,regions=regions))
screen('map','09-35-49','Amap','Find your way','Everyday navigation, transport, and the home screen.', '''
公交地铁|gōng jiāo dì tiě|Bus & metro|4,66.6,16,2.2
实时公交|shí shí gōng jiāo|Live bus arrivals|23,66.6,16,2.2
骑行|qí xíng|Cycling|45,66.6,11,2.2
打车|dǎ chē|Get a taxi|65,66.6,9,2.2
订酒店|dìng jiǔ diàn|Book a hotel|81,66.6,14,2.2
火车票机票|huǒ chē piào jī piào|Train & flight tickets|1,73.6,21,2.3
顺风车|shùn fēng chē|Carpool|25,73.6,14,2.3|A ride with a driver already heading in your direction.
景点游玩|jǐng diǎn yóu wán|Attractions & sightseeing|61,73.6,17,2.3
更多工具|gèng duō gōng jù|More tools|81,73.6,16,2.3
导航|dǎo háng|Start navigation|56,81,13,2.5
首页|shǒu yè|Home|11,93,8,2
探索|tàn suǒ|Explore|28,93,9,2
长按说话|cháng àn shuō huà|Hold to speak|45,93,17,2
我的|wǒ de|My account|81,93,9,2|Literally “mine”; a common label for your account area.
''')
screen('cafe','09-36-26','Amap','A café at a glance','Opening hours, reviews, and getting there.', '''
已收藏|yǐ shōu cáng|Saved to favorites|64,31,10,2|已 marks an action that has already happened.
评价|píng jià|Reviews|25,34.4,7,2
宠物友好|chǒng wù yǒu hǎo|Pet friendly|40,37.5,14,2.2
带小院|dài xiǎo yuàn|Has a small courtyard|58,37.5,14,2.2
营业中|yíng yè zhōng|Open now|5,44,10,2.2
详情|xiáng qíng|Details|37,44,9,2.2
地图|dì tú|Map|74,51.2,8,2
电话|diàn huà|Call|85,51.2,8,2
网友推荐菜|wǎng yǒu tuī jiàn cài|User-recommended dishes|4,57,23,2.5
查看|chá kàn|View|85,57.2,8,2
搜周边|sōu zhōu biān|Search nearby|8,92.7,10,2
分享|fēn xiǎng|Share|29,92.7,8,2
打车|dǎ chē|Get a taxi|40,92.7,8,2
导航|dǎo háng|Start navigation|56,90.7,11,3
路线|lù xiàn|Routes|78,90.7,11,3
''')
screen('reviews','09-36-52','Amap','Read the reviews','Filter reviews and understand common tags.', '''
全部|quán bù|All|15,6.7,10,2.5
带图|dài tú|With photos|29,6.7,10,2.5
最新|zuì xīn|Newest|50,6.7,10,2.5
精选|jīng xuǎn|Featured|65,6.7,10,2.5
好评|hǎo píng|Positive reviews|85,6.7,10,2.5
本地人评价|běn dì rén píng jià|Reviews by locals|6,12.5,18,2
周末人多|zhōu mò rén duō|Busy on weekends|42,17,15,2.2
宠物友好可带狗|chǒng wù yǒu hǎo kě dài gǒu|Pet friendly; dogs welcome|6,21.6,24,2.2
饮品味道好|yǐn pǐn wèi dào hǎo|Drinks taste good|38,21.6,19,2.2
现场拍摄|xiàn chǎng pāi shè|Photos taken on site|41,33.8,14,2
全文|quán wén|Full text|83,47.4,8,2.2
写真实评价帮助更多人|xiě zhēn shí píng jià bāng zhù gèng duō rén|Write an honest review to help others|29,91.2,47,2.8
''')
screen('transit','09-37-06','Amap','Choose a route','Compare public transport and travel preferences.', '''
我的位置|wǒ de wèi zhì|My location|18,6.9,20,2.3
公共交通|gōng gòng jiāo tōng|Public transport|13,15.4,17,2.4
打车|dǎ chē|Get a taxi|43,15.4,10,2.4
顺风车|shùn fēng chē|Carpool|63,15.4,15,2.4
现在出发|xiàn zài chū fā|Leave now|9,22,16,2.3
偏好|piān hào|Preferences|40,22,8,2.3
高德推荐|gāo dé tuī jiàn|Recommended by Amap|63,22,17,2.3
综合最优|zōng hé zuì yōu|Best overall|24,28,17,2.3
步行|bù xíng|Walking|6,31.8,8,2.1
即将进站|jí jiāng jìn zhàn|Arriving at the station soon|65,40.6,16,2.2
最佳备选|zuì jiā bèi xuǎn|Best alternative|25,48.7,18,2.3
费用少|fèi yòng shǎo|Lower cost|25,69.4,12,2.2
等待首站发车|děng dài shǒu zhàn fā chē|Waiting to depart the first stop|66,81.9,23,2.2
帮我查查天气|bāng wǒ chá cha tiān qì|Check the weather for me|16,91.5,30,2.5
''')
screen('discover','09-37-23','Dianping','Discover nearby','Search, browse categories, and explore the city.', '''
关注|guān zhù|Following|3,6.2,10,2.4
附近|fù jìn|Nearby|32,6.2,10,2.4
热点|rè diǎn|Trending|45,6.2,10,2.4
搜索|sōu suǒ|Search|85,11,9,2.3
甜点|tián diǎn|Desserts|14,11,9,2.3
美食|měi shí|Food & dining|7,21.2,8,2.1
休闲玩乐|xiū xián wán lè|Leisure & entertainment|23,21.2,15,2.1
酒店民宿|jiǔ diàn mín sù|Hotels & guesthouses|43,21.2,15,2.1
景点游玩|jǐng diǎn yóu wán|Attractions & sightseeing|62,21.2,15,2.1
医学美容|yī xué měi róng|Medical beauty treatments|4,29.7,15,2.1
特价团|tè jià tuán|Special group deals|25,29.7,11,2.1
按摩足疗|àn mó zú liáo|Massage & foot treatments|43,29.7,15,2.1
丽人美发|lì rén měi fà|Beauty & hair salons|62,29.7,15,2.1
电影演出|diàn yǐng yǎn chū|Movies & performances|82,29.7,15,2.1
免费试|miǎn fèi shì|Try for free|53,34.9,11,2.1
首页|shǒu yè|Home|6,94,10,2.5
地图|dì tú|Map|25,94,10,2.5
打卡|dǎ kǎ|Check in|45,94,11,2.5|Record your visit to a place.
消息|xiāo xi|Messages|65,94,10,2.5
我的|wǒ de|My account|84,94,10,2.5
''')
screen('profile','09-37-32','Dianping','Your account','Orders, favorites, and your personal profile.', '''
设置背景|shè zhì bèi jǐng|Set background|57,6.8,14,2.1
编辑资料|biān jí zī liào|Edit profile|78,19.8,15,2.2
粉丝|fěn sī|Followers|10,30.8,8,2
关注|guān zhù|Following|25,30.8,8,2
获赞|huò zàn|Likes received|40,30.8,8,2
我的足迹|wǒ de zú jì|Places I have visited|9,34.8,17,2.2
打卡|dǎ kǎ|Check in|42,34.8,8,2.2
口味档案|kǒu wèi dàng àn|Taste profile|69,34.8,16,2.2
订单|dìng dān|Orders|12,50.8,9,2
收藏|shōu cáng|Favorites|28,50.8,9,2
待评价|dài píng jià|Awaiting review|44,50.8,12,2|Places or purchases you have not reviewed yet.
最近浏览|zuì jìn liú lǎn|Recently viewed|62,50.8,16,2
卡券|kǎ quàn|Cards & coupons|83,50.8,10,2
发笔记|fā bǐ jì|Publish a post|80,59,12,2.3|笔记 literally means notes; here it means a social post.
动态|dòng tài|Activity feed|5,66.4,10,2.6
笔记|bǐ jì|Posts|23,66.4,10,2.6
评价|píng jià|Reviews|41,66.4,10,2.6
相册|xiàng cè|Photo album|72,66.8,8,2
搜索|sōu suǒ|Search|87,66.8,9,2
去评价|qù píng jià|Write a review|78,73.4,13,2.3
''')
screen('location','09-37-54','Dianping','Narrow the location','Choose an area and browse nearby businesses.', '''
全部|quán bù|All|4,12,10,2.5
商户|shāng hù|Businesses|21,12,10,2.5
团购|tuán gòu|Group-buy deals|37,12,10,2.5|Discount packages purchased through the app; often usable individually.
外卖|wài mài|Delivery|54,12,10,2.5
全城|quán chéng|Whole city|10,19,9,2.2
排序|pái xù|Sort|28,19,9,2.2
上榜商家|shàng bǎng shāng jiā|Ranked businesses|45,19,15,2.2
附近咖啡店|fù jìn kā fēi diàn|Nearby coffee shops|66,19,18,2.2
指定地点|zhǐ dìng dì diǎn|Choose a location|78,25.3,17,2.2
热门|rè mén|Popular|5,30.5,9,2.2
我的附近|wǒ de fù jìn|Near me|29,30.5,16,2.2
商区|shāng qū|Commercial areas|5,35.6,10,2.3
行政区|xíng zhèng qū|Administrative districts|5,40.7,15,2.3
地铁|dì tiě|Metro|5,45.6,10,2.3
商场|shāng chǎng|Shopping malls|5,50.6,10,2.3
''')
screen('sort','09-37-57','Dianping','Sort the results','A useful set of phrases you will see everywhere.', '''
智能排序|zhì néng pái xù|Smart sorting|5,24.7,17,2.5
距离优先|jù lí yōu xiān|Nearest first|5,30,17,2.5
人气优先|rén qì yōu xiān|Most popular first|5,35,17,2.5
好评优先|hǎo píng yōu xiān|Best reviewed first|5,40,17,2.5
低价优先|dī jià yōu xiān|Lowest price first|5,45.1,17,2.5
高价优先|gāo jià yōu xiān|Highest price first|5,50.2,17,2.5
查看更​​多|chá kàn gèng duō|View more|80,72.7,15,2.3
'''.replace('\u200b',''))
screen('filters','09-38-08','Dianping','Refine your search','Ratings, facilities, and useful filter controls.', '''
户外露台|hù wài lù tái|Outdoor terrace|65,19,16,2.2
商户品质|shāng hù pǐn zhì|Business quality|4,24.7,16,2.3
商户评分|shāng hù píng fēn|Business rating|4,29.5,16,2.3
收录年限|shōu lù nián xiàn|Years listed|4,34.6,16,2.3|How long a business has been listed on the platform.
优惠|yōu huì|Special offers|4,39.7,9,2.2
服务|fú wù|Services|4,44.8,9,2.2
营业时间|yíng yè shí jiān|Opening hours|4,49.8,16,2.3
排队桌数|pái duì zhuō shù|Number of parties waiting|4,54.9,16,2.3|桌 counts dining parties or tables in the queue.
价格区间|jià gé qū jiān|Price range|4,59.9,16,2.3
设施|shè shī|Facilities|4,64.9,9,2.3
用餐场景|yòng cān chǎng jǐng|Dining occasion|4,70,16,2.3
当地人推荐|dāng dì rén tuī jiàn|Recommended by locals|30,35.6,18,2.2
上榜餐厅|shàng bǎng cān tīng|Ranked restaurants|55,35.6,14,2.2
连锁商户|lián suǒ shāng hù|Chain businesses|78,35.6,15,2.2
重置|chóng zhì|Reset|21,77.4,11,2.6
确定|què dìng|Confirm|69,77.4,11,2.6
''')
screen('services','09-38-19','Dianping','Dining services','Book a table, join a queue, and check opening hours.', '''
神券商家|shén quàn shāng jiā|Special-coupon businesses|31,28,16,2.2
买单|mǎi dān|Pay the bill|59,28,8,2.2
团购|tuán gòu|Group-buy deals|82,28,9,2.2
促销|cù xiāo|Promotions|35,34,8,2.2
在线订座|zài xiàn dìng zuò|Reserve a table online|31,45.9,16,2.2
在线排队|zài xiàn pái duì|Join the queue online|54,45.9,16,2.2
可外卖|kě wài mài|Delivery available|80,45.9,12,2.2
24小时营业|èr shí sì xiǎo shí yíng yè|Open 24 hours|30,68.7,19,2.3
营业中|yíng yè zhōng|Open now|57,68.7,13,2.3
更多|gèng duō|More|4,70.8,9,2.2
重置|chóng zhì|Reset|21,77.4,11,2.6
确定|què dìng|Confirm|69,77.4,11,2.6
''')
screen('facilities','09-38-23','Dianping','Find the right table','Queue lengths, budgets, and restaurant facilities.', '''
当前不排队|dāng qián bù pái duì|No queue right now|30,30.1,18,2.2
排队5桌内|pái duì wǔ zhuō nèi|At most 5 parties waiting|54,30.1,17,2.2
排队10桌内|pái duì shí zhuō nèi|At most 10 parties waiting|76,30.1,20,2.2
排队20桌内|pái duì èr shí zhuō nèi|At most 20 parties waiting|29,36.1,20,2.2
50以下|wǔ shí yǐ xià|50 yuan or less|33,46.8,13,2.2
300以上|sān bǎi yǐ shàng|300 yuan or more|56,52.8,14,2.2
有大桌|yǒu dà zhuō|Large tables available|34,63.7,12,2.2
有包厢|yǒu bāo xiāng|Private rooms available|57,63.7,12,2.2
双人包厢|shuāng rén bāo xiāng|Private room for two|79,63.7,15,2.2
可停车|kě tíng chē|Parking available|57,69.7,12,2.2
重置|chóng zhì|Reset|21,77.4,11,2.6
确定|què dìng|Confirm|69,77.4,11,2.6
''')
(root/'src/data.json').write_text(json.dumps(screens,ensure_ascii=False,indent=2)+'\n')
print(f'{len(screens)} screenshots; {sum(len(s["regions"]) for s in screens)} annotations')
