// Chiêu của lính địch: mỗi loại một chiêu, mỗi tên dùng một lần, từ lượt 2. Trùm có tuyệt chiêu riêng (bosses.js) nên không dùng bảng này.
// Tìm theo tên quân trước (WHO), không có thì theo lớp (BY_CLASS). note tối đa 70 chữ.
/** Đòn đánh. eff giống chiêu môn phái (data/arts.js); vẫn có thể trượt, không hạ gục người đang đầy máu. fx: [bảng màu, hiệu ứng]. */
const hit = (name, note, power, style, eff, fx, col) => ({ kind: 'hit', foe: true, uses: 1, hits: 3, name, note, power, style, eff, fx, col });
/** Thế thủ: tung khi không với tới ai mà quân ta đã lại gần. */
const guard = (name, note, wall, r, fx, col) => ({ kind: 'guard', foe: true, uses: 1, name, note, boon: { wall }, r, fx, col });

const SHIELD = guard('DỰNG KHIÊN', 'Khi chưa với tới ai: mình và lính đứng cạnh bớt 4 sát lực phải nhận.', 4, 1, ['steel', ['guard']], '#c8d0e0');

const BY_CLASS = {
  general: SHIELD, halberdier: SHIELD,
  cavalier: hit('XUNG PHONG', 'Đâm mạnh hơn và hất mục tiêu lùi một ô.', 1.15, 'charge', { shove: 3 }, ['blood', ['thrust', 'star']], '#ff8a6a'),
  dragon_knight: hit('BỔ NHÀO', 'Lao từ trên cao, sát lực ×1,25.', 1.25, 'charge', {}, ['ice', ['thrust', 'burst']], '#8fd8ff'),
  archer: hit('TÊN XUYÊN GIÁP', 'Mũi tên xuyên sang người đứng ngay phía sau.', 1.1, 'rain', { line: [1, 0.5] }, ['wind', ['thrust', 'star']], '#a8f0c0'),
  mage: hit('PHÉP NỔ', 'Phép nổ lan sang người đứng cạnh mục tiêu.', 1.05, 'spell', { splash: 0.35 }, ['fire', ['burst', 'ground']], '#ff9a4a'),
  swordsman: hit('LIÊN TRẢM', 'Chém liền ba nhát, sát lực ×1,25.', 1.25, 'flurry', {}, ['blood', ['cross', 'upslash']], '#ff7a7a'),
  assassin: hit('DAO TẨM ĐỘC', 'Nhát đâm để lại hai tầng độc.', 1, 'flurry', { venom: 2 }, ['heal', ['claw', 'vortex']], '#a8e05a'),
  berserker: hit('BỔ ĐẤT', 'Bổ rìu nứt đất, lan sang người đứng cạnh.', 1.1, 'smash', { splash: 0.35 }, ['dust', ['quake', 'cleave']], '#e0b070'),
  skeleton: hit('HÚT SINH KHÍ', 'Hút nửa sát lực thành máu của mình.', 1.05, 'flurry', { drain: 50 }, ['dark', ['claw', 'vortex']], '#c8a0ff'),
  zombie: hit('CẮN XÉ', 'Hút nửa sát lực thành máu, để lại một tầng độc.', 1.05, 'smash', { drain: 50, venom: 1 }, ['heal', ['claw', 'spikes']], '#9cc46a'),
  cultist: hit('LỜI NGUYỀN', 'Làm mục tiêu chậm lại, thêm một tầng độc.', 1, 'spell', { chill: true, venom: 1 }, ['dark', ['vortex', 'spikes']], '#b07aff'),
  warlock: hit('LỜI NGUYỀN CỔ', 'Làm mục tiêu chậm lại, thêm hai tầng độc.', 1.05, 'spell', { chill: true, venom: 2 }, ['dark', ['vortex', 'spikes']], '#b07aff'),
  watcher: hit('TRỪNG MẮT', 'Ánh nhìn khiến mục tiêu bị chậm.', 1.1, 'spell', { chill: true }, ['blood', ['rays', 'vortex']], '#ff7a9a'),
  wyrm: hit('PHUN LỬA', 'Lửa phun xuyên sang người đứng ngay phía sau.', 1.05, 'spell', { line: [1, 0.5] }, ['fire', ['blast', 'ground']], '#ff8a3a'),
  robot: hit('PHÓNG ĐIỆN', 'Điện giật lan sang người đứng cạnh, làm chậm mục tiêu.', 1, 'spell', { splash: 0.35, chill: true }, ['thunder', ['zap', 'star']], '#8fe0ff'),
  beast: hit('CẮN GIẬT', 'Cắn chặt rồi hất, để lại hai tầng độc.', 1.1, 'flurry', { venom: 2, shove: 2 }, ['blood', ['claw', 'cross']], '#ff8a7a'),
  turret: hit('BẮN LIÊN THANH', 'Đạn xuyên hai người phía sau mục tiêu.', 1, 'rain', { line: [2, 0.4] }, ['gold', ['star', 'burst']], '#ffd070'),
  tank: hit('PHÁO TRỰC XẠ', 'Đạn pháo nổ lan quanh mục tiêu và hất lùi.', 1.05, 'rain', { splash: 0.4, shove: 4 }, ['fire', ['blast', 'quake']], '#ffb04a'),
  spirit: hit('QUẤN CHỈ', 'Sợi chỉ quấn chặt, làm mục tiêu chậm lại và hút 30% sát lực.', 1.05, 'flurry', { drain: 30, chill: true }, ['blood', ['cross', 'vortex']], '#ff9ad0'),
  voidking: hit('NUỐT SÁNG', 'Hút 40% sát lực, làm mục tiêu chậm lại.', 1.05, 'flurry', { drain: 40, chill: true }, ['dark', ['spikes', 'claw']], '#b89aff'),
};
const WHO = {
  camel: hit('BÃO CÁT', 'Cát hất tung, đánh lan người đứng cạnh.', 1.05, 'charge', { splash: 0.35 }, ['dust', ['quake', 'thrust']], '#f0c878'),
  sandgun: hit('ĐẠN CÁT', 'Phát đạn xuyên người phía sau, làm chậm mục tiêu.', 1, 'rain', { line: [1, 0.5], chill: true }, ['dust', ['thrust', 'burst']], '#f0c878'),
  dancer: hit('VŨ ĐIỆU ĐAO', 'Vừa múa vừa chém, hút 40% sát lực.', 1.15, 'flurry', { drain: 40 }, ['blood', ['cross', 'slash']], '#ff9a7a'),
  bear: hit('VỒ BĂNG', 'Cú vồ hất lùi và làm chậm mục tiêu.', 1.1, 'smash', { shove: 3, chill: true }, ['ice', ['claw', 'quake']], '#a8e4ff'),
  icewitch: hit('MƯA BĂNG', 'Băng rơi lan quanh mục tiêu, làm chậm.', 1, 'spell', { splash: 0.35, chill: true }, ['ice', ['spikes', 'burst']], '#a8e4ff'),
  bosun: hit('QUĂNG NEO', 'Neo sắt hất mục tiêu lùi một ô, đập vào vật cản thì đau thêm.', 1.1, 'smash', { shove: 6 }, ['dust', ['quake', 'star']], '#9ac4e8'),
  trooper: hit('QUÉT ĐẠN', 'Quét một loạt, trúng cả người đứng cạnh.', 1, 'rain', { splash: 0.4 }, ['gold', ['star', 'burst']], '#ffd070'),
  biker: hit('TÔNG XE', 'Tông thẳng, hất mục tiêu lùi một ô.', 1.15, 'charge', { shove: 5 }, ['fire', ['thrust', 'blast']], '#ff9a4a'),
  torch: hit('THIÊU RỤI', 'Lửa lan quanh mục tiêu, đất bốc cháy.', 1, 'spell', { splash: 0.3, burn: 1 }, ['fire', ['blast', 'ground']], '#ff8a3a'),
  porter: hit('NÉM THÙNG', 'Thùng sắt nổ tung, lan sang người đứng cạnh.', 1.1, 'smash', { splash: 0.35 }, ['fire', ['blast', 'quake']], '#ffb04a'),
  spore: hit('TUNG BÀO TỬ', 'Hai tầng độc cho mục tiêu, lan sang người đứng cạnh.', 0.95, 'spell', { venom: 2, splash: 0.25 }, ['heal', ['vortex', 'burst']], '#a8f07a'),
};
export const DRILLS = { ...BY_CLASS, ...WHO };
/** Chiêu của lính u, hoặc null: trùm, quân ta và quân được gọi ra không có. */
export const drillOf = u => (u.team !== 'enemy' || u.boss || u.guest || u.decoy ? null : WHO[u.defId] || BY_CLASS[u.classId] || null);
/** Lính chưa tung chiêu ở lượt đầu, để người chơi kịp xem trận thế. */
export const DRILL_TURN = 2;
