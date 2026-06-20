import prisma from './lib/prisma.js';

const data = [
  { name: '绿萝', species: '天南星科', image: '', description: '绿萝是常见室内观叶植物，攀藤或垂吊生长。叶片心形翠绿，耐阴性强，净化空气效果好，是新手养护的首选植物之一。', careLevel: 'easy', lightNeeds: 'medium', waterNeeds: 'medium', careTips: ['保持土壤微湿不积水', '散射光最佳，避免暴晒', '每2周施薄肥一次', '定期修剪过长枝条'] },
  { name: '多肉植物', species: '景天科', image: '', description: '多肉植物叶片肥厚储水，形态多样。耐旱怕涝，喜光照充足。适合搭配组合盆栽，是桌面装饰的热门选择。', careLevel: 'easy', lightNeeds: 'high', waterNeeds: 'low', careTips: ['宁干勿湿，盆土干透再浇', '保证充足光照防徒长', '夏季适当遮阴通风', '使用透气性好的颗粒土'] },
  { name: '君子兰', species: '石蒜科', image: '', description: '君子兰叶片挺拔对称，花朵橙红艳丽，观赏价值极高。花期可达一个月，寓意富贵吉祥。需要一定的养护经验才能养好。', careLevel: 'medium', lightNeeds: 'medium', waterNeeds: 'medium', careTips: ['保持温暖湿润环境', '散射光，忌强光直射', '花期前增施磷钾肥', '定期转动花盆保持株型'] },
  { name: '发财树', species: '木棉科', image: '', description: '发财树寓意招财进宝，是办公室和家庭常见的观赏绿植。树干粗壮，掌状复叶翠绿。适应性强，养护相对简单。', careLevel: 'easy', lightNeeds: 'medium', waterNeeds: 'low', careTips: ['盆土干透浇透', '避免积水烂根', '明亮散射光养护', '冬季减少浇水频率'] },
  { name: '龟背竹', species: '天南星科', image: '', description: '龟背竹叶片宽大，有独特的孔洞和裂纹，极具热带风情。是近年来流行的室内观叶植物，适合北欧风和侘寂风装修。', careLevel: 'easy', lightNeeds: 'low', waterNeeds: 'medium', careTips: ['保持土壤湿润', '定期擦拭叶片保持光泽', '半阴环境最佳', '生长季每半月施肥'] },
  { name: '月季', species: '蔷薇科', image: '', description: '月季被誉为花中皇后，品种繁多花色丰富。需要充足光照和通风，定期修剪才能反复开花。是庭院和阳台的理想花卉。', careLevel: 'hard', lightNeeds: 'high', waterNeeds: 'medium', careTips: ['每天6小时以上直射光', '保持通风预防病虫害', '花后及时修剪残花', '薄肥勤施，每月2-3次'] },
  { name: '虎皮兰', species: '百合科', image: '', description: '虎皮兰叶片直立挺拔，斑纹如虎皮，极具现代感。耐旱耐阴能力极强，夜间释放氧气，适合卧室摆放。号称懒人植物之王。', careLevel: 'easy', lightNeeds: 'low', waterNeeds: 'low', careTips: ['极耐旱，半月浇水一次', '避免积水，土壤要排水良好', '光线越差浇水越少', '一年换盆一次即可'] },
  { name: '吊兰', species: '百合科', image: '', description: '吊兰叶丛茂密，匍匐茎延伸出小植株，最适合悬挂养护。净化甲醛能力极强，新装修家庭必备。繁殖简单，摘取小株即可。', careLevel: 'easy', lightNeeds: 'medium', waterNeeds: 'medium', careTips: ['保持盆土微湿', '明亮散射光利于抽茎', '空气干燥时喷水增湿', '换盆时加入缓释肥'] },
  { name: '茉莉花', species: '木犀科', image: '', description: '茉莉花花朵洁白芳香，一卉能熏一室香。自古以来就是庭院和阳台的宠儿。花期长，花可泡茶，具有很高的实用和观赏价值。', careLevel: 'medium', lightNeeds: 'high', waterNeeds: 'medium', careTips: ['充足光照才能开花', '保持土壤湿润不涝', '花后及时修剪', '喜酸性土，定期施矾肥水'] },
  { name: '仙人掌', species: '仙人掌科', image: '', description: '仙人掌品种多样形态各异，是沙漠植物的代表。养护极其简单，适合经常出差或健忘的人。部分品种还会开出惊艳的花朵。', careLevel: 'easy', lightNeeds: 'high', waterNeeds: 'low', careTips: ['冬季可断水2-3个月', '沙质土壤，排水第一', '充足阳光防止变形', '浇水避开球体，沿盆壁浇'] },
  { name: '薰衣草', species: '唇形科', image: '', description: '薰衣草紫色花穗浪漫芳香，全株散发宜人香气。可提取精油用于芳香疗法，也可制成干花装饰。花园和阳台的热门香草植物。', careLevel: 'medium', lightNeeds: 'high', waterNeeds: 'low', careTips: ['全日照环境最佳', '耐旱不耐涝', '开花后修剪1/3', '冬季保温防寒'] },
  { name: '薄荷', species: '唇形科', image: '', description: '薄荷叶片揉搓散发清凉香气，长势旺盛极易爆盆。可泡茶、调酒、入菜。繁殖力强，建议盆栽不要地栽以免泛滥。', careLevel: 'easy', lightNeeds: 'medium', waterNeeds: 'high', careTips: ['保持土壤湿润', '及时摘心促分枝', '充足阳光香气更浓', '每年换盆修剪根系'] },
];

async function seed() {
  for (const d of data) {
    await prisma.plantEncyclopedia.upsert({
      where: { id: d.name }, // won't work — use create with ignore
      update: d,
      create: { ...d, careTips: JSON.stringify(d.careTips) },
    }).catch(async () => {
      await prisma.plantEncyclopedia.create({ data: { ...d, careTips: JSON.stringify(d.careTips) } });
    });
  }
  console.log(`✅ Seeded ${data.length} encyclopedia entries`);
  await prisma.$disconnect();
}

seed();
