// Trùm: khi còn nửa máu thì cuồng nộ (một lần), đổi hình dạng, mạnh lên và có tuyệt chiêu.
// form: tên bộ hình trong manifest (tools/ascend.py). gain: chỉ số cộng thêm. máu hồi khi biến hình: FURY_HEAL
// glow: bảng màu hiệu ứng (Fx.js). skill: như trong skills.js, thêm drain: % sát thương hồi lại cho trùm

const boss = (form, title, glow, gain, skill, line) => ({ form, title, glow, gain, skill, line });
const skill = (name, style, power, hits, extra = {}) => ({ name, style, power, hits, ...extra });

export const BOSSES = {
  garm: boss('garm_fury', 'HỎA NGỤC TƯỚNG', 'fire', { atk: 1, skl: 1 },
    skill('ĐỊA NGỤC PHỦ', 'smash', 1.4, 4), 'Thành này là mồ chôn các ngươi!'),
  morva: boss('morva_fury', 'HUYẾT NGUYỆT CHÚA TỂ', 'blood', { atk: 1, spd: 1 },
    skill('HUYẾT NGUYỆT', 'spell', 1.4, 6, { drain: 50 }), 'Máu các ngươi sẽ nhuộm đỏ trăng!'),
  varkas: boss('varkas_fury', 'TỬ VƯƠNG BẤT DIỆT', 'heal', { atk: 1, skl: 1, res: 1 },
    skill('DIỆT THẾ', 'spell', 1.5, 8), 'Cái chết chỉ là khởi đầu. Quỳ xuống!'),
  // Trùm của Cổng Thời Đại. form 'era...' là giữ hình thời đại, chỉ nhuộm đỏ
  admiral: boss('garm_fury', 'HỎA TƯỚNG BIỂN ĐỎ', 'fire', { atk: 1, skl: 1 },
    skill('BÃO LỬA CẢNG', 'smash', 1.4, 5), 'Đốt hết! Không để lại một cánh buồm!'),
  ironking: boss('era3_foe', 'PHÁO ĐÀI DI ĐỘNG', 'fire', { atk: 1, skl: 1 },
    skill('TỔNG PHÁO KÍCH', 'spell', 1.4, 7), 'QUÁ NHIỆT. CHUYỂN SANG HỦY DIỆT.'),
  mother: boss('era4_foe', 'MẪU THỂ THỨC TỈNH', 'blood', { atk: 1, spd: 1 },
    skill('XÓA DỮ LIỆU', 'spell', 1.4, 8), 'CÁC NGƯƠI LÀ LỖI CẦN XÓA.'),
  faceless: boss('era5_foe', 'VUA KHÔNG MẶT', 'blood', { atk: 1, skl: 1, spd: 1 },
    skill('LÃNG QUÊN', 'flurry', 1.5, 9), 'Rồi ngươi cũng sẽ quên tên mình.'),
};
export const FURY_AT = 0.5;
export const FURY_HEAL = { normal: 30, hard: 60 };   // máu tối thiểu sau khi biến hình, % tối đa

// Mức Khó: cộng vào mọi quân địch
export const HARD = { levels: 1, bonus: { hp: 2, skl: 2 } };
