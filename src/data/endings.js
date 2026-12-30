// Ba cái kết. pick: nút chọn ở cây cầu. lines tối đa 36 chữ mỗi dòng sau khi ngắt. young: chỉ còn Accor trẻ; mask: Accor đeo mặt nạ.
export const ENDINGS = {
  break: {
    pick: 'PHÁ ẤN', title: 'MỘT SÁNG BÌNH THƯỜNG', scene: 'scene_field_0', young: true,
    lines: [
      'Accor đập Thuyết Ấn xuống mặt cầu. Vòng lặp đứt. Không có hạm đội nào từng tới.',
      'Từng người trong đội tan vào nắng. Boren cười to. Silke vẫy tay. Lucas đi sau cùng, vẫn ngoái lại.',
      'Bên bờ nam, một vị vua trẻ rút kiếm. Tay run, và không hiểu vì sao mình lại muốn khóc.',
    ],
  },
  keep: {
    pick: 'GIỮ ẤN', title: 'VUA KHÔNG MẶT', scene: 'scene_era5_0', mask: true,
    lines: [
      'Chỉ một lần nữa thôi. Lần này sẽ cứu được tất cả. Accor nhặt chiếc mặt nạ rỗng lên.',
      'Mặt nạ vừa khít, như đã được đẽo cho gương mặt này từ một ngàn năm trước.',
      'Trên trời, một ngôi sao bắt đầu di chuyển.',
    ],
    note: 'Đã mở VÒNG LẶP 2 ở màn hình đầu',
  },
  // Phần 2
  cut: {
    pick: 'CẮT SỢI CHỈ', title: 'VÀ SÁNG HÔM SAU', scene: 'scene_field_0',
    lines: [
      'Rina đưa kiếm. Accor cắt sợi chỉ, nhẹ như cắt một nút áo. Năm thời đại từ từ trở về chỗ của mình.',
      'Mai mờ dần, cười toe: "Cháu về trước nhé. Hẹn gặp mọi người, lâu lâu nữa." Accor trẻ xách kiếm chạy qua sông.',
      'Hôm sau mặt trời mọc ở một chỗ khác một chút. Boren nướng khoai. Không ai biết chuyện gì sẽ xảy ra tiếp theo cả.',
    ],
    note: 'Hết Phần 2: bạn đã giành lại Ngày Mai',
  },
  weave: {
    pick: 'DẠY NÓ DỆT NGÀY MỚI', title: 'TẤM VẢI NĂM MÀU', scene: 'scene_era4_0',
    lines: [
      'Varkas ngồi xuống cạnh Dệt Giờ, gỡ nút thắt ba trăm năm trước mình buộc. "Đừng níu. Dệt tiếp đi. Mỗi ngày một hàng."',
      'Năm thời đại ở lại bên nhau. Lạc đà chở hàng qua phố neon, rồng xếp hàng mua bánh, tàu vũ trụ đậu ở bến sông Lam.',
      'Mỗi tối, Dệt Giờ hỏi: "Mai còn không?" Và cả bàn ăn cùng trả lời: "Còn chứ. Rửa bát đi."',
    ],
    note: 'Kết ẩn Phần 2: mời Varkas đi cùng',
  },
  // Phần 3
  free: {
    pick: 'THÁO CHIẾC YÊN', title: 'BẦU TRỜI CÓ BẦY', scene: 'scene_era5_0',
    lines: [
      'Accor tháo chiếc yên xuống. "Không có người cưỡi thì cũng không cần yên." Hỗn Độn rùng mình, nhẹ bỗng, rồi tập chạy.',
      'Đêm nào các thần thú cũng lẻn đi chơi với nó tới sáng. Chủ của chúng biết hết, và để cửa mở.',
      'Từ đó trên trời có thêm một chòm sao. Nó không giống con gì cả, nên trẻ con được đặt cho nó tên gì cũng được.',
    ],
    note: 'Hết Phần 3: bầy thú đã đủ',
  },
  name: {
    pick: 'GỌI TÊN NÓ', title: 'NGƯỜI QUAY LẠI', scene: 'scene_field_0',
    lines: [
      'Lão thợ săn chống nỏ leo lên tới nơi, thở không ra hơi. Bốn mươi đời nhà lão mang một cái tên. Lão gọi to cái tên ấy.',
      'Hỗn Độn vẫy đuôi, sập mất nửa ngọn núi. Rồi nó cúi rạp xuống, thật thấp, đúng như đã tập từ ngàn vạn năm trước.',
      'Lão ngồi lên yên, vừa vặn như in. "Đi chậm thôi con, ta già rồi." Boren quay mặt đi, bảo là bụi bay vào mắt.',
    ],
    note: 'Kết ẩn Phần 3: nghe lão thợ săn kể hết',
  },
  mist: {
    pick: 'TRẢ ẤN CHO VARKAS', title: 'MÀN SƯƠNG KHÔNG CẦN MÁU', scene: 'scene_forest_0',
    lines: [
      'Mạc Sầu biết công thức. Silke biết tính. Lucas biết khi nào phải dừng. Accor chỉ cần tin họ.',
      'Bốn người dựng lại màn sương, nuôi bằng hơi nước sông Lam thay vì mạng người, rồi trao ấn cho Varkas trẻ.',
      'Hạm đội bay ngang và không thấy gì ngoài mây. Không ai phải chết. Sáng hôm sau, cả đội cãi nhau xem ai nấu cơm.',
    ],
    note: 'Kết ẩn: tha Mạc Sầu, Lucas và Silke',
  },
};
/** Những kết chọn được với các lựa chọn đã làm. */
/** Kết của Phần 2; kết ẩn cần có Varkas trong đội. */
export const endings2 = story => ['cut', ...(story.varkas !== 'banish' ? ['weave'] : [])];
/** Kết của Phần 3; kết ẩn cần nghe hết chuyện của lão thợ săn. */
export const endings3 = story => ['free', ...(story.hunter === 'spare' ? ['name'] : [])];
export const endingsOf = story => ['break', 'keep', ...(['chancellor', 'lucas', 'silke'].every(k => story[k] === 'spare') ? ['mist'] : [])];
