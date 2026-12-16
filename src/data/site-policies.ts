export type SitePolicy = {
  slug: string;
  title: string;
  summary: string;
  sections: { title: string; paragraphs: string[] }[];
};

export const sitePolicies: SitePolicy[] = [
  {
    slug: "dat-box-doi-huy",
    title: "Đặt box, đổi lịch & huỷ lịch",
    summary: "Cách giữ chỗ, yêu cầu đổi lịch và huỷ khi khách iu thay đổi kế hoạch.",
    sections: [
      { title: "Đặt và kiểm tra lịch", paragraphs: [
        "Khách iu chọn dịch vụ, ngày, giờ và điền thông tin liên hệ chính xác. Sau khi đặt, hãy kiểm tra thông báo kết quả và lưu lại thông tin đặt box để tra cứu hoặc nhờ Jozo hỗ trợ.",
        "Lịch phục vụ phụ thuộc vào tình trạng trống tại thời điểm hệ thống xác nhận. Nếu chưa nhận được kết quả rõ ràng hoặc thông tin không đúng, vui lòng liên hệ Jozo trước khi đặt thêm một lịch tương tự.",
      ] },
      { title: "Khi cần đổi hoặc huỷ lịch", paragraphs: [
        "Khách iu có thể vào mục Tra cứu đặt box để tìm lịch đã đặt và dùng thao tác huỷ khi hệ thống cho phép. Chỉ xem là huỷ thành công sau khi nhận được thông báo xác nhận; nếu không thể thao tác, hãy liên hệ Jozo để kiểm tra.",
        "Để đổi ngày, giờ, loại box hoặc số người, vui lòng liên hệ Jozo. Việc đổi lịch cần được Jozo xác nhận và phụ thuộc vào tình trạng trống; gửi yêu cầu chưa đồng nghĩa lịch cũ đã được đổi.",
        "Nếu không thể đến, khách iu vui lòng báo sớm để Jozo sắp xếp lại chỗ. Jozo không nhận cọc hoặc thanh toán trước cho việc đặt box trên website.",
      ] },
      { title: "Đến trễ hoặc không đến", paragraphs: [
        "Nếu đến trễ quá 15 phút so với giờ đặt, box sẽ được huỷ và có thể được sắp xếp cho khách khác, theo lưu ý hiển thị tại form đặt box.",
        "Nếu dự kiến đến trễ, hãy liên hệ Jozo để kiểm tra khả năng hỗ trợ. Việc giữ chỗ hoặc sắp xếp lại cần được nhân viên xác nhận, không mặc nhiên được gia hạn.",
      ] },
      { title: "Khi Jozo không thể phục vụ lịch đã đặt", paragraphs: [
        "Nếu có sự cố thiết bị, thay đổi hoạt động hoặc tình huống khiến lịch đã đặt không thể phục vụ, Jozo sẽ trao đổi với khách iu qua thông tin liên hệ đã cung cấp để thống nhất phương án phù hợp, như đổi lịch hoặc huỷ lịch.",
        "Khách iu không cần cung cấp mật khẩu tài khoản hoặc mã OTP cho người tự nhận hỗ trợ đổi hay huỷ lịch. Khi có nghi ngờ, hãy liên hệ lại qua kênh chính thức của Jozo.",
      ] },
    ],
  },
  {
    slug: "thanh-toan",
    title: "Thanh toán & xử lý sai sót",
    summary: "Thanh toán sau khi sử dụng và cách nhờ Jozo kiểm tra hoá đơn, giao dịch.",
    sections: [
      { title: "Thời điểm thanh toán", paragraphs: [
        "Khách iu thanh toán sau khi sử dụng dịch vụ. Jozo không nhận cọc hoặc thanh toán trước cho việc đặt box trên website. Nếu nhận được yêu cầu chuyển tiền để giữ box, hãy liên hệ Jozo để xác minh trước khi thực hiện.",
        "Khi thanh toán tại quầy, vui lòng kiểm tra thông tin người nhận và hướng dẫn trực tiếp của nhân viên, đặc biệt với giao dịch chuyển khoản.",
      ] },
      { title: "Kiểm tra giá và hoá đơn", paragraphs: [
        "Khách iu vui lòng xem giá của dịch vụ, thời gian sử dụng và điều kiện ưu đãi trước khi dùng. Nếu cần thêm thời gian, đổi dịch vụ hoặc gọi thêm món, hãy hỏi nhân viên về khả năng phục vụ và khoản tiền tương ứng.",
        "Trước khi thanh toán, hãy cùng nhân viên kiểm tra thời gian sử dụng, món đã gọi, ưu đãi được áp dụng và tổng tiền. Quyền lợi thành viên được trình bày tại trang Chính sách thành viên và theo cấu hình áp dụng của chương trình.",
      ] },
      { title: "Thanh toán thừa hoặc có sai sót", paragraphs: [
        "Nếu nghi ngờ tính nhầm, ghi nhận thiếu giao dịch hoặc thanh toán thừa, khách iu vui lòng liên hệ quầy hoặc kênh hỗ trợ chính thức, kèm thông tin đặt box, thời điểm sử dụng và chứng từ liên quan nếu có.",
        "Jozo sẽ đối chiếu thông tin giao dịch và trao đổi cách xử lý với khách iu. Nếu xác nhận có khoản cần hoàn, số tiền, phương thức và thời gian xử lý sẽ được thông báo trong quá trình giải quyết; không áp dụng một mốc hoàn tiền cố định trên trang này.",
        "Chỉ gửi thông tin cần thiết để đối chiếu. Không gửi mật khẩu ngân hàng, mã OTP hoặc toàn bộ thông tin thẻ thanh toán.",
      ] },
    ],
  },
  {
    slug: "bao-ve-du-lieu",
    title: "Bảo vệ dữ liệu cá nhân",
    summary: "Thông tin khách iu cung cấp, cách website sử dụng và kênh gửi yêu cầu về dữ liệu.",
    sections: [
      { title: "Thông tin và mục đích sử dụng", paragraphs: [
        "Khi đặt box, website tiếp nhận tên, số điện thoại và chi tiết đặt chỗ để xử lý lịch, liên hệ hỗ trợ và đối chiếu việc sử dụng dịch vụ.",
        "Khi đăng ký hoặc sử dụng tài khoản thành viên, thông tin có thể gồm họ tên, số điện thoại, ngày sinh, email nếu được cung cấp, thông tin đăng nhập và lịch sử liên quan đến quyền lợi thành viên. Mật khẩu đăng ký được xử lý dưới dạng băm để phục vụ xác thực.",
        "Nếu gửi hồ sơ tuyển dụng hoặc phản ánh, thông tin khách iu nhập được dùng để tiếp nhận, liên hệ và xử lý nội dung tương ứng. Hãy chỉ cung cấp thông tin cần thiết, tránh gửi giấy tờ hoặc dữ liệu nhạy cảm không được yêu cầu.",
      ] },
      { title: "Cookie và dữ liệu trên trình duyệt", paragraphs: [
        "Website dùng cookie phục vụ phiên đăng nhập và xác thực. Bộ nhớ trình duyệt như localStorage được dùng để lưu tạm dữ liệu giá; sessionStorage có thể giữ thông tin hỗ trợ thao tác với đặt box trong phiên của tab.",
        "Khách iu có thể quản lý hoặc xoá cookie và dữ liệu website trong cài đặt trình duyệt. Việc chặn hoặc xoá các dữ liệu này có thể khiến tài khoản đăng xuất hoặc một số thao tác không tiếp tục được. Xoá dữ liệu trình duyệt không đồng nghĩa xoá dữ liệu đã gửi lên hệ thống.",
      ] },
      { title: "Ảnh và nội dung cá nhân", paragraphs: [
        "Chỉ chọn ảnh hoặc nội dung khách iu có quyền sử dụng và đã có sự đồng ý phù hợp của người xuất hiện trong đó. Không gửi nội dung riêng tư, nhạy cảm hoặc xâm phạm quyền của người khác.",
        "Với tính năng ảnh sự kiện đang ở chế độ xem trước, việc chọn ảnh không đồng nghĩa ảnh đã được lưu cho đặt box hoặc chuyển tới TV. Hãy đọc trạng thái hiển thị của tính năng và liên hệ Jozo nếu cần kiểm tra ảnh đã gửi hoặc yêu cầu xoá.",
      ] },
      { title: "Hệ thống cung cấp dịch vụ và liên kết ngoài", paragraphs: [
        "Việc tiếp nhận và xử lý thông tin được thực hiện qua các hệ thống vận hành website, đặt chỗ, tài khoản và lưu trữ liên quan. Khi liên hệ hỗ trợ, thông tin cần thiết cũng được sử dụng để xác minh và giải quyết yêu cầu.",
        "Khi mở Facebook, TikTok, bản đồ hoặc nội dung của bên thứ ba, khách iu có thể chuyển sang dịch vụ có chính sách dữ liệu riêng. Vui lòng xem chính sách của dịch vụ đó trước khi chia sẻ thêm thông tin.",
      ] },
      { title: "Lưu giữ và yêu cầu về dữ liệu", paragraphs: [
        "Nếu cần biết thời gian lưu giữ thông tin của mình, khách iu vui lòng liên hệ Jozo để kiểm tra theo loại dữ liệu và giao dịch liên quan. Yêu cầu xoá cần phân biệt thông tin tài khoản, đặt chỗ, giao dịch và dữ liệu phải giữ để giải quyết nghĩa vụ hoặc tranh chấp liên quan.",
        "Khách iu có thể liên hệ Jozo để yêu cầu kiểm tra, chỉnh sửa hoặc xoá thông tin cá nhân, hoặc trao đổi về việc tiếp tục sử dụng dữ liệu đã cung cấp. Jozo sẽ xác minh yêu cầu và thông báo phạm vi xử lý, bao gồm trường hợp chưa thể xoá dữ liệu liên quan đến giao dịch hoặc nghĩa vụ cần lưu giữ.",
        "Đây là kênh tiếp nhận yêu cầu qua nhân viên, không phải chức năng xoá tài khoản tự động. Vui lòng không gửi mật khẩu, mã OTP hoặc giấy tờ nhạy cảm trong tin nhắn ban đầu.",
      ] },
    ],
  },
  {
    slug: "dieu-khoan-su-dung",
    title: "Điều khoản sử dụng & nội quy",
    summary: "Những lưu ý khi sử dụng website, tài khoản và dịch vụ tại Jozo.",
    sections: [
      { title: "Thông tin đặt chỗ và tài khoản", paragraphs: [
        "Khách iu vui lòng cung cấp thông tin chính xác, chỉ thao tác với tài khoản hoặc lịch đặt thuộc quyền sử dụng của mình. Không dùng thông tin người khác để đặt chỗ, truy cập tài khoản hoặc huỷ lịch khi chưa được phép.",
        "Giữ riêng mật khẩu và thông tin xác thực; đăng xuất khi dùng thiết bị chung. Nếu phát hiện truy cập bất thường, hãy liên hệ Jozo và thay đổi mật khẩu khi có thể.",
      ] },
      { title: "Sử dụng box và thiết bị", paragraphs: [
        "Vui lòng sử dụng box, tay cầm và thiết bị theo hướng dẫn của nhân viên; giữ gìn không gian chung và không tự tháo lắp hoặc thay đổi cấu hình thiết bị. Khi thiết bị có lỗi, hãy báo nhân viên thay vì tự sửa.",
        "Nếu xảy ra hư hỏng hoặc sự cố, khách iu và nhân viên cùng kiểm tra hiện trạng để làm rõ và trao đổi hướng xử lý. Trang này không quy định một mức phạt hoặc bồi thường cố định.",
      ] },
      { title: "Nội dung và ứng xử", paragraphs: [
        "Không dùng dịch vụ để phát tán nội dung trái pháp luật, xâm phạm quyền riêng tư, quấy rối hoặc gây ảnh hưởng đến khách khác. Với ảnh, bài nhạc và nội dung tự chọn, vui lòng tôn trọng quyền của người có liên quan.",
        "Bảo quản tư trang và kiểm tra đồ dùng trước khi rời box. Khi thất lạc đồ, hãy thông báo cho nhân viên kèm thời gian và vị trí sử dụng để được hỗ trợ tìm kiếm.",
      ] },
      { title: "Giá, ưu đãi và thông tin cập nhật", paragraphs: [
        "Giá và ưu đãi cần được đọc cùng điều kiện áp dụng của dịch vụ hoặc chương trình tương ứng. Nếu thông tin trên website và hướng dẫn tại quầy chưa thống nhất, hãy yêu cầu làm rõ trước khi sử dụng hoặc thanh toán.",
        "Nội dung chính sách có thể được cập nhật khi cách vận hành thay đổi. Nếu có thắc mắc liên quan đến lịch hoặc giao dịch đã phát sinh, Jozo sẽ đối chiếu thông tin xác nhận và điều kiện áp dụng tại thời điểm liên quan để trao đổi với khách iu.",
      ] },
    ],
  },
  {
    slug: "lien-he-phan-anh",
    title: "Liên hệ & giải quyết phản ánh",
    summary: "Kênh hỗ trợ chính thức và cách gửi phản ánh để Jozo kiểm tra đúng việc.",
    sections: [
      { title: "Kênh liên hệ", paragraphs: [
        "Khách iu có thể gọi 035 966 0934, gửi email tới jozostudiollc@gmail.com, nhắn Facebook chính thức được liên kết trên website hoặc trao đổi trực tiếp với nhân viên tại 30 Phan Trung, Tam Hiệp, Biên Hòa, Đồng Nai.",
        "Với việc cần xử lý ngay như đến trễ, thay đổi lịch gần giờ sử dụng hoặc sự cố tại box, vui lòng gọi hoặc báo trực tiếp nhân viên thay vì chỉ gửi email.",
      ] },
      { title: "Thông tin giúp kiểm tra nhanh", paragraphs: [
        "Vui lòng mô tả vấn đề, thời điểm xảy ra, mã hoặc thông tin đặt box nếu có và cách Jozo có thể liên hệ lại. Với vấn đề thanh toán, có thể gửi hình hoá đơn hoặc chứng từ đã che thông tin không cần thiết.",
        "Không đăng công khai số điện thoại, thông tin đặt chỗ hoặc chứng từ có dữ liệu cá nhân của mình và người khác. Không cung cấp mật khẩu, mã OTP hay thông tin đăng nhập ngân hàng.",
      ] },
      { title: "Tiếp nhận và xử lý", paragraphs: [
        "Jozo tiếp nhận nội dung, kiểm tra thông tin và trao đổi lại qua kênh liên hệ phù hợp. Nếu cần thêm thông tin hoặc thời gian xác minh, nhân viên sẽ trao đổi trong quá trình xử lý.",
        "Khi nhận phương án giải quyết, khách iu vui lòng phản hồi nếu còn điểm chưa rõ hoặc có thêm chứng từ. Thời gian xử lý phụ thuộc vào nội dung và dữ liệu cần đối chiếu; trang này không cam kết một thời hạn phản hồi cố định.",
      ] },
    ],
  },
];

export function getSitePolicy(slug: string): SitePolicy | undefined {
  return sitePolicies.find((policy) => policy.slug === slug);
}
