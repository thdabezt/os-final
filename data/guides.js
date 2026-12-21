export const GUIDES = {
  scheduling: {
    overview: 'Lập lịch CPU quyết định tiến trình nào trong Ready Queue được cấp CPU tiếp theo. Trong đề cuối kỳ, phần này có cả câu trắc nghiệm nhiều đáp án về tính chất thuật toán (Quiz 7) và bài tập điền AWT, ART, ATAT (Quiz 8 & slide 45).',
    concepts: [
      {
        title: 'Phân biệt Non-preemptive (NP) và Preemptive (P)',
        points: [
          'NP (không ngắt): FCFS, SJF, Priority (NP), Multi-level Queue (khi thiết kế không ngắt). Tiến trình chạy hết burst mới trả CPU.',
          'P (có ngắt): SRTF, Priority (P), Round Robin, Multi-level Queue (khi ngắt giữa hàng đợi), Multi-level Feedback Queue.',
          'Convoy effect (hiệu ứng đoàn tàu): xảy ra ở FCFS và Priority (khi tiến trình dài/ưu tiên cao chiếm CPU làm các tiến trình ngắn phải chờ dài).',
          'Starvation (đói CPU): xảy ra ở SJF, SRTF, Priority, Multi-level Queue. Cách khắc phục kinh điển là Aging (tăng dần độ ưu tiên theo thời gian chờ).',
        ],
      },
      {
        title: 'Quy ước tính toán của môn học',
        points: [
          '1 CPU, mỗi tiến trình chỉ có 1 CPU burst, bỏ qua thời gian context switch và I/O.',
          'Tie-break khi bằng tiêu chí chính: ưu tiên tiến trình đến trước (AT nhỏ hơn), rồi đến thứ tự trên bảng.',
          'SRTF và Priority (P) chỉ ngắt khi tiến trình mới thực sự tốt hơn hẳn; bằng nhau thì tiến trình đang chạy tiếp tục.',
          'Round Robin: Quiz 8 dùng quy ước requeue-first (tiến trình hết quantum được đẩy về cuối hàng đợi trước tiến trình đến đúng thời điểm biên quantum). Nếu đến giữa quantum thì luôn vào hàng đợi trước.',
        ],
      },
    ],
    formulas: [
      { expr: 'CT = Thời điểm kết thúc tiến trình trên biểu đồ Gantt', note: 'Completion Time' },
      { expr: 'TAT = CT − AT · WT = TAT − BT · RT = Start_đầu − AT', note: 'Với thuật toán không ngắt luôn có RT = WT' },
      { expr: 'Tổng WT = Σ WT_i · Tổng RT = Σ RT_i (KHÔNG chia cho n)', note: 'Đề thi giấy hay hỏi TỔNG RT xen giữa AWT và ATAT' },
      { expr: 'Throughput = Số tiến trình / Makespan (tổng thời gian hoàn thành)', note: 'Ví dụ đề giấy Câu 13: 4 tiến trình xong ở t = 16 ⇒ 4 / 16 = 0,25' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Lập biểu đồ Gantt và tính AWT / ART / ATAT (ví dụ SRTF & RR)',
        method: [
          'Bước 1: Ghi danh sách tiến trình theo thứ tự AT tăng dần. Với Priority, kiểm tra kỹ đề quy ước số nhỏ hơn hay lớn hơn là ưu tiên cao hơn.',
          'Bước 2: Với SRTF, chỉ cần xét chuyển tiến trình tại 2 loại mốc: khi có tiến trình mới đến (AT) hoặc khi tiến trình đang chạy hoàn thành.',
          'Bước 3: Với Round Robin (quantum q), ghi rõ Ready Queue ở từng mốc hết quantum. Nếu đề không nói khác, chú ý mốc biên: tiến trình đến trước mốc hết quantum luôn vào hàng trước; đúng mốc hết quantum kiểm tra quy ước đề.',
          'Bước 4: Từ Gantt đọc ngay First Start và CT của từng tiến trình, điền bảng CT → TAT = CT − AT → WT = TAT − BT → RT = Start − AT, rồi lấy trung bình cộng.',
        ],
        example: 'Ví dụ Quiz 8 (8 tiến trình, Priority số nhỏ ưu tiên cao): FCFS cho AWT = 13.875, ATAT = 18.75; SJF cho AWT = 10, ATAT = 14.875; SRTF giảm AWT xuống 9 và ART xuống 6.75; RR (q = 4, requeue-first) cho AWT = 16.25, ART = 10.25, ATAT = 21.125.',
      },
      {
        title: 'Dạng 2 · Bảng đối chiếu thuộc tính thuật toán (CPU_Scheduling.pdf trang 1)',
        method: [
          'Thuộc lòng 4 cột từ Quiz 7 với 7 thuật toán (a) FCFS, (b) SJF, (c) SRTF, (d) Priority, (e) RR, (f) MLQ, (g) MLFQ:',
          'NP: a, b, d, f · Preemptive: c, d, e, f, g.',
          'Convoy effect: a, d · Starvation: b, c, d, f.',
        ],
        example: 'Mẹo nhớ nhanh: RR và MLFQ không bị đói CPU; Priority và MLQ có mặt ở cả NP lẫn P vì tùy biến thể có ngắt hay không.',
      },
    ],
    pitfalls: [
      'Bẫy số 1 của đề thi giấy: trong cụm 3 câu liên tiếp, câu giữa hỏi TỔNG thời gian phản hồi (Total response time) trong khi câu đầu và câu cuối hỏi TRUNG BÌNH (Average WT, Average TAT). Đọc kỹ chữ "Tổng" hay "Trung bình" trước khi chia cho n.',
      'Quy ước Round Robin của môn học (đã kiểm chứng trên cả Quiz 8 và đề thi giấy giữa kỳ): dùng requeue-first — tiến trình hết quantum được xếp về cuối hàng đợi TRƯỚC tiến trình đến đúng tại mốc biên quantum.',
      'Nhầm WT với RT ở thuật toán có ngắt (SRTF, Priority P, RR): RT chỉ tính lần đầu được chạy, không cộng các khoảng chờ sau khi bị ngắt.',
      'Nhầm chiều độ ưu tiên: đề môn học luôn quy ước số nhỏ hơn = ưu tiên cao hơn (1 cao nhất).',
    ],
  },

  threads: {
    overview: 'Luồng (thread) là đơn vị cơ bản sử dụng CPU trong một tiến trình. Trọng tâm cuối kỳ của chương này là các mô hình đa luồng, phân biệt concurrency/parallelism và tính toán theo định luật Amdahl (Multi_Threading.pdf & Quiz 6).',
    concepts: [
      {
        title: 'Luồng dùng chung gì và có riêng gì',
        points: [
          'Dùng chung trong cùng tiến trình: vùng code (text), vùng dữ liệu toàn cục (data), heap và tài nguyên HĐH (tệp đang mở, tín hiệu).',
          'Riêng cho từng luồng: Thread ID, Program Counter (PC), tập thanh ghi (register set) và ngăn xếp (stack).',
          'Tạo luồng rẻ hơn tạo tiến trình vì không cần cấp phát lại không gian địa chỉ mới; chuyển ngữ cảnh giữa các luồng cùng tiến trình cũng nhẹ hơn.',
        ],
      },
      {
        title: 'Concurrency vs Parallelism và mô hình ánh xạ',
        points: [
          'Concurrency (đồng thời): nhiều tác vụ cùng đạt tiến triển (có thể xen kẽ trên 1 lõi). Parallelism (song song): nhiều tác vụ thực sự chạy đồng thời tại cùng thời điểm trên nhiều lõi.',
          'Data parallelism: chia dữ liệu ra nhiều phần, các lõi thực hiện cùng một phép toán trên từng phần. Task parallelism: phân bổ các tác vụ/luồng khác nhau lên các lõi.',
          'Many-to-One: nhiều user thread → 1 kernel thread; một luồng gọi blocking system call sẽ chặn toàn bộ tiến trình, không chạy song song đa lõi.',
          'One-to-One: mỗi user thread ánh xạ 1 kernel thread (Windows, Linux); tận dụng đa lõi tốt nhưng tạo nhiều luồng tốn tài nguyên nhân.',
          'Many-to-Many: ghép kênh nhiều user thread lên số lượng kernel thread nhỏ hơn hoặc bằng.',
        ],
      },
    ],
    formulas: [
      { expr: 'Speedup ≤ 1 / (S + (1 − S) / N)', note: 'Định luật Amdahl: S là tỷ lệ tuần tự (0 < S ≤ 1), (1 − S) là tỷ lệ song song, N là số lõi' },
      { expr: 'lim (N → ∞) Speedup = 1 / S', note: 'Giới hạn tăng tốc tối đa dù có vô hạn lõi xử lý' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Tính hệ số tăng tốc Amdahl và giới hạn khi N → ∞',
        method: [
          'Bước 1: Đọc kỹ đề cho phần tuần tự (S) hay phần song song (1 − S). Đổi % sang số thập phân (vd 25% = 0,25).',
          'Bước 2: Thay vào 1 / (S + (1 − S) / N). Nếu đề hỏi khi N → ∞ thì bỏ số hạng (1 − S)/N, lấy ngay 1 / S.',
          'Bước 3: Nếu đề hỏi "con số thực tế hợp lý" (như Quiz 6 Câu 9), tính cận trên lý thuyết trước; đáp án thực tế hợp lý phải NHỎ HƠN cận trên Amdahl vì thực tế luôn có chi phí đồng bộ/tạo luồng/chia sẻ bộ nhớ.',
        ],
        example: 'Quiz 6 Q9: 95% song song (S = 0,05), N = 20 lõi ⇒ Cận trên Amdahl = 1 / (0,05 + 0,95/20) = 1 / 0,0975 ≈ 10,26. Vì Amdahl là giới hạn lý tưởng chưa tính overhead đa lõi, con số thực tế hợp lý trong 4 đáp án (12,48 / 8 / 10,26 / 20) là 8.',
      },
    ],
    pitfalls: [
      'Thay nhầm phần song song (1 − S) vào vị trí của S trong mẫu số — đề thi giấy thường ghi "80% song song hóa" hoặc "86% song song hóa", phải tự lấy S = 1 − 0,80 = 0,20 hoặc S = 0,14 trước khi tính.',
      'Chọn đúng giá trị cận trên Amdahl khi đề hỏi giá trị thực tế hợp lý ở hệ đa lõi hiện đại (bẫy Quiz 6 Câu 9).',
      'Với CPU có SMT/Hyper-threading (ví dụ đề giấy Câu 1: 5 lõi vật lý / 15 luồng logic), các luồng chia sẻ cùng lõi vật lý nên khi ước lượng N thực tế cho Amdahl không dùng thẳng 15 mà dùng mức hiệu dụng gần số lõi vật lý (khoảng 6–8).',
    ],
  },

  deadlocks: {
    overview: 'Deadlocks là một trong những chương chắc chắn có bài tập điền/chọn đáp án: kiểm tra đồ thị cấp phát tài nguyên (RAG), thuật toán Banker kiểm tra trạng thái an toàn và phát hiện chu trình bằng Wait-for Graph (Deadlocks.pdf & Quiz 12).',
    concepts: [
      {
        title: '4 điều kiện cần Coffman (phải xảy ra đồng thời)',
        points: [
          'Mutual Exclusion (Loại trừ lẫn nhau): ít nhất một tài nguyên không thể dùng chung cùng lúc.',
          'Hold and Wait (Giữ và chờ): tiến trình đang giữ ít nhất 1 tài nguyên và chờ tài nguyên khác đang bị giữ.',
          'No Preemption (Không trưng dụng): tài nguyên chỉ được giải phóng tự nguyện khi tiến trình dùng xong.',
          'Circular Wait (Chờ vòng): tồn tại vòng tiến trình P0 chờ P1, ..., Pn chờ P0.',
        ],
      },
      {
        title: 'Ba hướng xử lý bế tắc',
        points: [
          'Prevention (Ngăn chặn): phá vỡ ít nhất 1 trong 4 điều kiện Coffman (thường đánh số thứ tự tài nguyên để phá Circular Wait).',
          'Avoidance (Phòng tránh): biết trước nhu cầu tối đa (Max), chỉ cấp phát khi hệ thống vẫn ở Safe State (thuật toán Banker). Lưu ý: Safe ⇒ chắc chắn không deadlock; Unsafe ⇒ có nguy cơ deadlock (chưa chắc đã deadlock ngay).',
          'Detection & Recovery (Phát hiện & Khôi phục): dùng Wait-for Graph (tài nguyên 1 thể hiện) hoặc ma trận Request/Allocation (nhiều thể hiện, độ phức tạp O(m·n²)).',
        ],
      },
    ],
    formulas: [
      { expr: 'Available = Total − Σ Allocation', note: 'Vector tài nguyên đang rỗi hiện có' },
      { expr: 'Need[i] = Max[i] − Allocation[i]', note: 'Tài nguyên tiến trình Pi còn có thể yêu cầu thêm' },
      { expr: 'Điều kiện chạy tiếp: Need[i] ≤ Work ⇒ Work = Work + Allocation[i]', note: 'An toàn nếu mọi tiến trình đều có Finish[i] = true' },
      { expr: 'Cấp Request[i]: (1) Req ≤ Need[i]  (2) Req ≤ Available  (3) Giả định cấp vẫn Safe', note: 'Thuật toán yêu cầu tài nguyên Banker' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Phân tích chu trình RAG (Deadlocks.pdf Bài 1, 2, 3)',
        method: [
          'Quy tắc RAG thuần túy: Không có chu trình ⇒ Không deadlock. Có chu trình và mỗi loại tài nguyên chỉ có 1 thể hiện ⇒ Chắc chắn deadlock. Có chu trình nhưng có tài nguyên nhiều thể hiện ⇒ Có thể deadlock (cần phân tích sâu thêm).',
          'Phân tích đầy đủ trạng thái (như Bài 3): Đếm số thể hiện rỗi của từng tài nguyên! Nếu còn thể hiện rỗi đáp ứng được yêu cầu của một tiến trình nằm trong chu trình, tiến trình đó sẽ chạy xong, trả tài nguyên và phá vỡ vòng chờ ⇒ Không thể deadlock.',
        ],
        example: 'Bài 3 (R1=1, R2=2, R3=1; P1 giữ R2(1) xin R3; P2 giữ R3 xin R1; P3 giữ R1 xin R2(1)): Tổng R2 đã giữ chỉ là 1 nên còn 1 thể hiện R2 rỗi! Cấp ngay cho P3 ⇒ P3 xong trả R1, R2 ⇒ P2 nhận R1 xong trả R3 ⇒ P1 xong ⇒ Không thể deadlock.',
      },
      {
        title: 'Dạng 2 · Trạng thái an toàn & Banker (Deadlocks.pdf Bài 4–8 & Slide 49–52)',
        method: [
          'Bước 1: Tính Available = Tổng tài nguyên − Tổng Allocation.',
          'Bước 2: Lập cột Need = Max − Allocation cho tất cả tiến trình.',
          'Bước 3: Đặt Work = Available. Lần lượt chọn tiến trình chưa xong có Need ≤ Work, cộng Allocation của nó vào Work và đánh dấu xong.',
          'Bước 4: Với câu hỏi "Tại t1, Pi yêu cầu thêm k đơn vị, có cấp được không?", trước hết kiểm tra k ≤ Need[i] và k ≤ Available; sau đó trừ Available đi k, cộng Allocation[i] thêm k, trừ Need[i] đi k rồi chạy lại Bước 3.',
        ],
        example: 'Bài 4–5 (20 băng từ; Max 12/6/9; Alloc 7/3/6): Available = 4, Need = 5/3/3. P1 (Need 3 ≤ 4) xong ⇒ Work = 7 ⇒ P2 xong ⇒ Work = 13 ⇒ P0 xong (An toàn). Khi P2 xin thêm 2: Available = 2, Alloc = 7/3/8, Need = 5/3/1 ⇒ P2 (Need 1 ≤ 2) xong trước ⇒ Work = 10 ⇒ P1 ⇒ P0 ⇒ Cấp được.',
      },
      {
        title: 'Dạng 3 · Đồ thị chờ Wait-for Graph (Deadlocks.pdf Bài 9–10)',
        method: [
          'Chỉ áp dụng khi mỗi tài nguyên có 1 thể hiện. Nếu Pi yêu cầu tài nguyên R mà Pj đang giữ R, vẽ mũi tên Pi → Pj.',
          'Tìm chu trình có hướng khép kín. Chỉ những tiến trình NẰM TRONG chu trình mới là tiến trình tham gia chu trình deadlock.',
        ],
        example: 'Bài 9–10: P1→P2, P2→P3, P3→P1 và P4→P2. Chu trình là P1→P2→P3→P1. P4 chỉ trỏ vào P2 chứ không thuộc vòng kín nên danh sách tham gia chu trình là P1, P2, P3.',
      },
    ],
    pitfalls: [
      'Đếm nhầm tiến trình P4 (chờ một tiến trình bị deadlock nhưng không nằm trên chu trình) vào tập "tiến trình tham gia chu trình deadlock" (bẫy Bài 10).',
      'Quên cập nhật cả 3 giá trị (Available giảm, Allocation tăng, Need giảm) khi giả lập cấp phát trong Banker.',
      'Nhầm giữa "không an toàn" (unsafe) với "đã xảy ra deadlock": unsafe chỉ nghĩa là hệ thống không còn đảm bảo tránh được deadlock.',
    ],
  },

  'main-memory': {
    overview: 'Chương Quản lý bộ nhớ chính có mật độ câu bài tập cao nhất (17 bài trong Main_Memory.pdf và 20 câu trong Quiz 14), gồm 5 nhóm phép tính rất gọn và dễ ăn trọn điểm nếu thuộc đúng công thức.',
    concepts: [
      {
        title: 'Địa chỉ logic, vật lý và MMU',
        points: [
          'CPU sinh địa chỉ logic (ảo); chương trình người dùng chỉ làm việc với địa chỉ logic và không thấy địa chỉ vật lý thật.',
          'MMU (Memory Management Unit) chuyển đổi địa chỉ logic sang địa chỉ vật lý lúc chạy (execution-time binding).',
          'Thời gian swap tỷ lệ thuận với dung lượng bộ nhớ cần swap ra/vào đĩa.',
        ],
      },
      {
        title: 'Cấp phát liên tục, Phân trang và Phân đoạn',
        points: [
          'MFT (phân vùng cố định): có phân mảnh trong (internal fragmentation); tiến trình lớn hơn partition thì không nạp được.',
          'MVT (phân vùng động): có phân mảnh ngoài (external fragmentation — tổng trống đủ nhưng không liên tục), khắc phục bằng compaction hoặc chuyển sang paging.',
          'Paging (Phân trang): chia RAM thành các frame, bộ nhớ logic thành các page cùng kích thước; loại bỏ hoàn toàn phân mảnh ngoài, chỉ còn phân mảnh trong ở trang cuối. Khi TLB hit chỉ cần 1 lần truy cập RAM để lấy dữ liệu; khi TLB miss cần 2 lần truy cập RAM (1 đọc page table + 1 đọc dữ liệu).',
          'Segmentation (Phân đoạn): địa chỉ là cặp (segment, offset); phản ánh góc nhìn logic của lập trình viên; vẫn gặp phân mảnh ngoài.',
        ],
      },
    ],
    formulas: [
      { expr: 'Base/Limit: hợp lệ ⇔ 0 ≤ logical < Limit ⇒ physical = Base + logical', note: 'Nếu logical ≥ Limit hoặc < 0 ⇒ trap lỗi địa chỉ (quy ước điền -1)' },
      { expr: 'Offset bits = log₂(Page size) · Frame bits = log₂(RAM / Page size) · Page bits = Logical bits − Offset bits', note: 'Tách bit địa chỉ phân trang' },
      { expr: 'p = ⌊logical / page_size⌋ · d = logical mod page_size · physical = frame × page_size + d', note: 'Chuyển địa chỉ thập phân trong phân trang' },
      { expr: 'EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn', note: 'n = memory access, ε = TLB lookup, α = hit ratio (0..1)' },
      { expr: 'Segmentation: hợp lệ ⇔ 0 ≤ offset < limit[s] ⇒ physical = base[s] + offset', note: 'Kiểm tra offset chặt (< limit), không lấy dấu =' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Base/Limit & Phân đoạn (Bài 1–3, 15–17)',
        method: [
          'Kiểm tra điều kiện chặt: 0 ≤ logical < Limit (hoặc 0 ≤ offset < Limit[segment]). Chú ý: logical = Limit là KHÔNG hợp lệ vì đánh chỉ số từ 0 đến Limit − 1.',
          'Nếu hợp lệ, cộng thẳng Base + logical (hoặc Base[s] + offset). Nếu không hợp lệ, ghi trap / -1.',
        ],
        example: 'Bài 1 (Limit = 2000): hợp lệ là 0, 1500, 1999; không hợp lệ là -1, 2000, 3000. Bài 2 (Base 4000, Limit 1000, logic 650): 4650. Bài 15 (Seg 0 base 2000 limit 600, offset 700): không hợp lệ vì 700 ≥ 600.',
      },
      {
        title: 'Dạng 2 · MFT / MVT và First-fit, Best-fit, Worst-fit (Bài 4–7)',
        method: [
          'First-fit: duyệt từ đầu danh sách hole, chọn ô đầu tiên ≥ kích thước yêu cầu.',
          'Best-fit: chọn ô nhỏ nhất trong các ô ≥ kích thước yêu cầu (dư ít nhất).',
          'Worst-fit: chọn ô lớn nhất trong các ô ≥ kích thước yêu cầu.',
          'MFT internal fragmentation: chỉ cộng phần dư (Partition − Size) của các tiến trình ĐƯỢC CẤP PHÁT. Tiến trình vượt kích thước partition bị từ chối nên KHÔNG tính phân mảnh trong cho nó.',
        ],
        example: 'Bài 5 (MFT partition 16 KB; P1=11, P2=15, P3=18): P1 dư 5 KB, P2 dư 1 KB, P3 > 16 KB không cấp được ⇒ tổng phân mảnh trong = 5 + 1 = 6 KB.',
      },
      {
        title: 'Dạng 3 · Số bit phân trang, đổi địa chỉ và TLB EAT (Bài 8–14)',
        method: [
          'Đổi mọi dung lượng sang lũy thừa của 2: 1 KB = 2¹⁰, 4 KB = 2¹², 1 MB = 2²⁰, 512 MB = 2²⁹.',
          'Tính p = chia lấy nguyên, d = chia lấy dư. Tra frame = pageTable[p], nhân frame × page_size + d.',
          'Tính EAT với TLB bằng công thức rút gọn EAT = 2n + ε − αn; khi tìm α để EAT < T thì giải bất phương trình α > (2n + ε − T) / n.',
        ],
        example: 'Bài 8 (RAM 512 MB = 2²⁹, Page 4 KB = 2¹², Logic 32 bit): Offset = 12 bit, Frame = 29 − 12 = 17 bit, Page = 32 − 12 = 20 bit. Bài 14 (n=100, ε=10, EAT < 130): 210 − 100α < 130 ⇒ α > 0,8.',
      },
    ],
    pitfalls: [
      'Lấy nhầm dấu ≤ thay vì < ở kiểm tra Limit: địa chỉ logic 2000 với Limit = 2000 là sai (hợp lệ chỉ tới 1999).',
      'Quên loại tiến trình vượt kích thước partition khi tính internal fragmentation MFT (bẫy Bài 5).',
      'Nhập nhầm phần trăm 80 thay vì tỉ lệ 0.8 (hoặc ngược lại) trong câu hỏi Hit ratio.',
    ],
  },

  'virtual-memory': {
    overview: 'Bộ nhớ ảo kết hợp phân trang theo yêu cầu (demand paging), thay thế trang và chống thrashing bằng mô hình Working-Set. Toàn bộ 14 câu trong Quiz 16 và Quiz 17 đều lấy trực tiếp từ Vitural_Memory.pdf.',
    concepts: [
      {
        title: 'Demand Paging, Copy-on-Write và Modify Bit',
        points: [
          'Demand paging chỉ nạp trang vào RAM khi CPU thực sự tham chiếu đến nó; bit valid (v) = đang ở RAM, invalid (i) = chưa nạp hoặc địa chỉ bất hợp lệ.',
          'Modify (dirty) bit đánh dấu trang đã bị ghi sửa: khi bị thay thế, chỉ trang có modify bit = 1 mới cần swap out ra đĩa; trang sạch chỉ cần ghi đè.',
          'Copy-on-Write (COW): sau fork(), cha và con dùng chung frame vật lý; chỉ tạo bản sao trang mới khi một bên thực hiện ghi.',
        ],
      },
      {
        title: 'Nghịch lý Belady và Thrashing',
        points: [
          'Nghịch lý Belady (Belady’s anomaly): tăng số frame nhưng số page fault lại TĂNG lên — xảy ra ở FIFO, KHÔNG xảy ra ở Optimal và LRU (vì chúng là stack algorithms).',
          'Thrashing: hệ thống dành nhiều thời gian swap trang ra/vào hơn thực thi lệnh vì tổng số frame các tiến trình cần (D = Σ WSSi) vượt quá tổng frame khả dụng (m). Giải pháp: tạm dừng (suspend) tiến trình hoặc cấp phát cục bộ kết hợp Working-Set / Page-Fault Frequency.',
        ],
      },
    ],
    formulas: [
      { expr: 'T_fault = (1 − q)·(overhead + swap_in + restart) + q·(overhead + swap_out + swap_in + restart)', note: 'q là xác suất trang bị sửa (modify bit = 1); đổi toàn bộ về cùng 1 đơn vị (ns)' },
      { expr: 'EAT = (1 − p) × T_mem + p × T_fault', note: 'p là tỉ lệ page fault (0 ≤ p ≤ 1)' },
      { expr: 'Tỉ lệ page fault (%) = (Số page fault / Tổng số tham chiếu) × 100%', note: 'Nạp vào frame rỗng ban đầu vẫn tính là page fault, nhưng không tính là replacement' },
      { expr: 'D = Σ WSS_i  (so sánh với m frame khả dụng)', note: 'Nếu D > m ⇒ xảy ra thrashing ⇒ tạm dừng tiến trình để kéo D ≤ m' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Tính EAT của Demand Paging có Modify Bit (Quiz 16 Q1–Q2)',
        method: [
          'Bước 1: Đổi MỌI thông số thời gian về nano giây (ns): 1 µs = 1.000 ns; 1 ms = 1.000.000 ns.',
          'Bước 2: Tính T1 (không swap out) = fault_overhead + swap_in + restart.',
          'Bước 3: Tính T2 (có swap out) = T1 + swap_out. Tính trung bình T_fault = (1 − q)·T1 + q·T2.',
          'Bước 4: Tính EAT = (1 − p)·T_mem + p·T_fault.',
        ],
        example: 'Quiz 16 Q1–Q2: T_mem = 100 ns, overhead = 2.000 ns, swap_in = 4.000.000 ns, swap_out = 6.000.000 ns, restart = 3.000 ns, q = 25%, p = 0,0002 ⇒ T1 = 4.005.000 ns, T2 = 10.005.000 ns ⇒ T_fault = 5.505.000 ns ⇒ EAT = 0,9998×100 + 0,0002×5.505.000 = 1.200,98 ns.',
      },
      {
        title: 'Dạng 2 · Thay thế trang FIFO, LRU, Optimal và Second-Chance (Quiz 16 Q3–Q6 & Quiz 17)',
        method: [
          'FIFO: thay trang nạp vào sớm nhất (dùng hàng đợi vòng).',
          'LRU: nhìn ngược về QUÁ KHỨ, thay trang có lần truy cập gần nhất xa nhất.',
          'Optimal: nhìn về TƯƠNG LAI, thay trang lâu được dùng lại nhất (hoặc không dùng lại nữa). Quy ước môn học: nếu nhiều trang đều không dùng lại, chọn trang ở frame chỉ số nhỏ nhất.',
          'Second-Chance (Clock — quy ước Quiz 17): con trỏ khởi đầu ở frame 1; mỗi lần tham chiếu (kể cả lúc mới nạp hay hit) đặt R = 1; khi HIT con trỏ ĐỨNG YÊN; khi FAULT nếu còn frame trống thì nạp vào và nhích con trỏ sang frame kế tiếp; nếu đầy thì quay vòng: gặp R = 1 thì xóa thành R = 0 và tiến tiếp, gặp R = 0 thì thay thế, đặt R = 1 và tiến con trỏ sang frame kế tiếp.',
        ],
        example: 'Quiz 17 (3 frame, chuỗi 1,2,3,4,2,5,3,2,6,5,4,2): 3 lần nạp đầu là fault (không phải replacement), 1 lần hit (bước 5 tại trang 2), 8 lần thay thế thực sự ⇒ tổng 11 fault, 1 hit, 8 replacement, tỉ lệ fault 91,67%.',
      },
      {
        title: 'Dạng 3 · Mô hình Working-Set Δ (Quiz 16 Q7–Q10)',
        method: [
          'Tại thời điểm t (đếm từ 1), lấy cửa sổ gồm tối đa Δ tham chiếu kết thúc tại vị trí t (từ max(1, t − Δ + 1) đến t).',
          'WSS(t) là số trang KHÁC NHAU trong cửa sổ đó.',
          'Với bài nhiều tiến trình: tính WSSi của từng tiến trình trên Δ tham chiếu gần nhất, cộng D = Σ WSSi. So với tổng số frame m: nếu D > m cần giảm ít nhất (D − m) frame; để tạm dừng ít tiến trình nhất, chọn tiến trình có WSS ≥ (D − m).',
        ],
        example: 'Quiz 16 Q9–Q10 (Δ = 5, m = 9): P1 có 5 tham chiếu cuối (2,3,4,1,5) ⇒ WSS1 = 5; P2 ⇒ 3; P3 ⇒ 3; P4 ⇒ 2. Tổng D = 13 > 9 (dư 4). Chỉ có P1 có WSS ≥ 4 nên tạm dừng P1 là đủ (còn 8 ≤ 9).',
      },
    ],
    pitfalls: [
      'Đổi sai đơn vị µs (10³ ns) và ms (10⁶ ns) khi tính EAT. Lưu ý slide 6 ghi nhầm "= 5,55ms" nhưng giá trị đúng theo ns là 5.505.000 ns (= 5,505 ms).',
      'Nhầm "số lần page fault" với "số lần thay thế trang thực sự" (replacement = faults − số frame ban đầu được lấp đầy).',
      'Di chuyển nhầm con trỏ Second-Chance khi xảy ra page hit (quy ước: hit chỉ đặt R = 1, KHÔNG di chuyển con trỏ).',
    ],
  },

  'file-system': {
    overview: 'Hệ thống tệp gồm 2 bài giảng (Lecture-10 Giao diện và Lecture-11 Cài đặt). File_System.pdf nhấn mạnh quyền truy cập RWX theo chuẩn Unix/Linux, đồng thời đề thi cuối kỳ thường hỏi thêm lý thuyết thư mục, cấp phát đĩa (Contiguous, FAT, Indexed, UNIX inode) và ngữ nghĩa dùng chung tệp.',
    concepts: [
      {
        title: 'Giao diện tệp, cấu trúc thư mục và ngữ nghĩa nhất quán',
        points: [
          'Cấu trúc thư mục: 1 mức (trùng tên, khó nhóm), 2 mức (mỗi user riêng nhưng khó nhóm), cây (đường dẫn tuyệt đối/tương đối), đồ thị phi chu trình DAG (hỗ trợ link/shortcut dùng chung tệp, xóa cần reference count), đồ thị tổng quát (cần phát hiện chu trình hoặc garbage collection).',
          'Mount: hệ thống tệp phải được gắn tại một mount point trước khi truy cập.',
          'Ngữ nghĩa nhất quán: UFS (Unix) — lệnh write có tác dụng ngay lập tức cho mọi tiến trình đọc khác; AFS (Andrew File System) — ngữ nghĩa theo phiên (session semantics), chỉ thấy thay đổi sau khi close.',
          'Open-file table lưu: file pointer, file-open count, vị trí trên đĩa và quyền truy cập. Khóa tệp có 2 loại: Mandatory (bắt buộc toàn cục) và Advisory (hợp tác).',
        ],
      },
      {
        title: 'Cài đặt và các phương pháp cấp phát khối đĩa',
        points: [
          'VFS (Virtual File System): lớp hướng đối tượng cho phép cùng bộ API thao tác trên nhiều loại hệ thống tệp khác nhau.',
          'Contiguous allocation: truy cập ngẫu nhiên nhanh (chỉ cần start + length) nhưng bị phân mảnh ngoài và khó mở rộng cỡ tệp. Hệ dựa trên extent mở rộng cho phép nhiều khối liên tục.',
          'Linked allocation: không phân mảnh ngoài, chỉ cần lưu khối đầu, nhưng truy cập ngẫu nhiên chậm O(n) và mất không gian cho con trỏ. FAT đưa toàn bộ con trỏ vào bảng riêng ở đầu phân vùng để tăng tốc truy cập ngẫu nhiên.',
          'Indexed allocation: gom mọi con trỏ khối vào index block; hỗ trợ truy cập ngẫu nhiên, không phân mảnh ngoài nhưng tốn khối chỉ số. UNIX dùng sơ đồ kết hợp (direct + single/double/triple indirect blocks trong inode).',
        ],
      },
    ],
    formulas: [
      { expr: 'Quyền RWX: r = 4 (100₂), w = 2 (010₂), x = 1 (001₂)', note: '3 nhóm liên tiếp: Owner · Group · Public (Others)' },
      { expr: 'Số con trỏ / khối chỉ số: k = Block_size / Pointer_size', note: 'Ví dụ block 4 KB, con trỏ 4 byte ⇒ k = 1024 con trỏ/khối' },
      { expr: 'Max blocks (UNIX inode) = direct + single·k + double·k² + triple·k³', note: 'Kích thước tệp tối đa = Max blocks × Block_size' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Quy đổi quyền truy cập tệp Unix/Linux (File_System.pdf trang 2)',
        method: [
          'Mỗi chữ số bát phân (0–7) ứng với 3 bit nhị phân [r w x] có trọng số [4 2 1].',
          'Đổi bát phân → ký tự: tách thành 3 chữ số (Owner, Group, Public). Ví dụ 7 = 4+2+1 = 111 = rwx; 6 = 4+2 = 110 = rw-; 5 = 4+1 = 101 = r-x; 1 = 001 = --x.',
          'Đổi ký tự → bát phân: chia chuỗi 9 ký tự thành 3 bộ 3 ký tự rồi cộng trọng số (r=4, w=2, x=1, -=0).',
        ],
        example: 'Ví dụ File_System.pdf: owner = 7 (111 = rwx), group = 6 (110 = rw-), public = 1 (001 = --x) ⇒ mã bát phân 761, chuỗi 9 ký tự rwxrw---x, nhị phân 111 110 001.',
      },
      {
        title: 'Dạng 2 · Tra chuỗi FAT & tính kích thước tệp tối đa UNIX Inode (Lecture-11)',
        method: [
          'FAT: bắt đầu từ start block trong directory entry, đọc FAT[block] làm khối tiếp theo cho tới khi gặp EOF (-1).',
          'UNIX Inode: tính k = Block_size / Pointer_size. Số khối dữ liệu = direct + k (single) + k² (double) + k³ (triple). Nhân với Block_size để ra dung lượng byte/MB/GB.',
        ],
        example: 'Lecture-11 trang 18: tệp test có start block = 217, FAT[217] = 618, FAT[618] = 339, FAT[339] = EOF ⇒ tệp chiếm 3 khối theo thứ tự 217 → 618 → 339.',
      },
    ],
    pitfalls: [
      'Nhầm thứ tự 3 nhóm quyền Unix: luôn là Owner → Group → Public/Others (trái sang phải).',
      'Nhầm trọng số: r=4, w=2, x=1 (không phải 1, 2, 4).',
      'Quên phân biệt ngữ nghĩa UFS (thấy ngay sau write) với AFS (thấy sau khi close).',
    ],
  },

  'storage-system': {
    overview: 'Trọng tâm của Hệ thống lưu trữ là 6 thuật toán lập lịch đĩa nhằm giảm thời gian tìm kiếm (seek time), tương đương giảm tổng quãng đường di chuyển đầu đọc tính theo cylinder (Storage_System.pdf & Quiz 18).',
    concepts: [
      {
        title: 'Đặc điểm 6 thuật toán lập lịch đĩa',
        points: [
          'FCFS: phục vụ đúng thứ tự đến; công bằng nhưng tổng quãng đường di chuyển thường rất lớn.',
          'SSTF (Shortest Seek Time First): luôn chọn yêu cầu gần vị trí đầu đọc hiện tại nhất; giống SJF nên có thể gây starvation (bỏ đói) các yêu cầu ở xa.',
          'SCAN (Elevator): quét một chiều đến tận biên đĩa (0 hoặc N−1) rồi đảo chiều phục vụ nốt chiều ngược lại.',
          'C-SCAN (Circular SCAN): chỉ phục vụ theo 1 chiều đến biên, sau đó nhảy vòng về biên đầu bên kia (không phục vụ lúc quay về) rồi quét tiếp theo đúng chiều cũ — thời gian chờ đồng đều hơn SCAN.',
          'LOOK / C-LOOK: giống SCAN / C-SCAN nhưng chỉ đi tới yêu cầu xa nhất (cmin hoặc cmax) rồi quay đầu ngay, KHÔNG chạm biên 0 hay N−1.',
        ],
      },
      {
        title: 'Quản lý đĩa và không gian Swap',
        points: [
          'Low-level (physical) formatting chia đĩa thành các sector (header, data, trailer/ECC) để bộ điều khiển đọc/ghi.',
          'Bootstrap tối giản nằm trong ROM nạp chương trình boot block trên đĩa để khởi động HĐH.',
          'Swap space trên đĩa đóng vai trò phần mở rộng của bộ nhớ chính (có thể nằm trong file system thông thường hoặc trên một raw partition riêng nhanh hơn).',
        ],
      },
    ],
    formulas: [
      { expr: 'Tổng quãng đường = Σ |c_i − c_{i−1}|', note: 'Cộng trị tuyệt đối khoảng cách giữa mọi bước liên tiếp trong thứ tự di chuyển của đầu đọc' },
      { expr: 'SCAN (giảm, 0..199): (head − 0) + (max_req − 0) nếu có yêu cầu > head', note: 'Đi tới biên 0 rồi quét lên tới yêu cầu lớn nhất' },
      { expr: 'C-LOOK (tăng, gồm vòng về): (c_max − head) + (c_max − c_min) + (last_below − c_min)', note: 'Quiz 18 tính CẢ đoạn di chuyển vòng từ c_max về c_min' },
    ],
    walkthroughs: [
      {
        title: 'Dạng 1 · Tính tổng quãng đường đầu đọc cho FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK',
        method: [
          'Bước 1: Sắp xếp tạm hàng đợi yêu cầu theo thứ tự tăng dần để không bỏ sót số nào, và đánh dấu vị trí đầu đọc ban đầu (head) cùng chiều di chuyển (tăng hay giảm).',
          'Bước 2: Ghi rõ dãy tọa độ đầu đọc đi qua theo từng thuật toán. Chú ý: SCAN/C-SCAN có thêm điểm biên (0 hoặc 199) nếu còn yêu cầu ở phía ngược lại; LOOK/C-LOOK thì không.',
          'Bước 3: Với C-SCAN và C-LOOK, đọc kỹ đề có tính đoạn di chuyển vòng hay không — Quiz 18 của môn học TÍNH CẢ đoạn di chuyển vòng.',
          'Bước 4: Tính tổng hiệu tuyệt đối từng đoạn liên tiếp (hoặc dùng công thức rút gọn theo từng đoạn đơn điệu để đỡ cộng nhầm).',
        ],
        example: 'Quiz 18 (0–199, head = 50, hàng đợi: 90, 10, 70, 130, 35, 160): FCFS = |90−50|+|10−90|+|70−10|+|130−70|+|35−130|+|160−35| = 460. SCAN (giảm): 50→35→10→0→70→90→130→160 = 50 + 160 = 210. C-LOOK (tăng, gồm vòng về): 50→70→90→130→160→10→35 = (160−50) + (160−10) + (35−10) = 110 + 150 + 25 = 285.',
      },
    ],
    pitfalls: [
      'Nhầm SCAN với LOOK: ở slide 6 Storage_System.pdf có con số 208 (thực chất là LOOK: 53→37→14→65..183 = 39 + 169 = 208), trong khi hình vẽ trang 7 và Quiz 18 Q3 đều cho SCAN chạm biên 0 (= 236 với ví dụ slide và = 210 với Quiz 18).',
      'Quên cộng đoạn nhảy vòng trong C-LOOK / C-SCAN khi đề yêu cầu "bao gồm cả đoạn di chuyển vòng".',
      'Bỏ sót 1 yêu cầu trong hàng đợi khi sắp xếp tay: luôn đếm lại xem đủ N yêu cầu chưa.',
    ],
  },

  sync: {
    overview: 'Bài mở rộng (chỉ lý thuyết — không nằm trong 7 PDF bài tập trọng tâm, nhưng có Quiz 10 và Quiz 11 rất dễ xuất hiện ở phần trắc nghiệm lý thuyết cuối kỳ).',
    concepts: [
      {
        title: 'Race Condition và 3 điều kiện miền găng (Critical Section)',
        points: [
          'Race condition: kết quả phụ thuộc vào thứ tự xen kẽ khi nhiều tiến trình cùng truy cập và ghi dữ liệu chia sẻ (ví dụ counter++ và counter-- cùng đọc 5, ghi 6 rồi ghi 4 ⇒ kết quả cuối là 4).',
          'Mutual Exclusion (Loại trừ lẫn nhau): tại một thời điểm tối đa 1 tiến trình ở trong miền găng.',
          'Progress (Tiến triển): nếu không có tiến trình nào trong miền găng và có tiến trình muốn vào, chỉ những tiến trình không ở remainder section mới tham gia quyết định và việc chọn không thể bị trì hoãn vô hạn.',
          'Bounded Waiting (Chờ có giới hạn): có giới hạn số lần tiến trình khác được vào miền găng trước một tiến trình đã gửi yêu cầu.',
        ],
      },
      {
        title: 'Giải pháp Peterson, Semaphore và Monitor',
        points: [
          'Peterson (2 tiến trình): dùng mảng flag[2] (báo ý định muốn vào miền găng) và biến turn (nhường lượt cho tiến trình kia); thỏa cả 3 điều kiện.',
          'Semaphore cổ điển: wait(S) chờ bận `while (S <= 0); S--;` (busy waiting / spinlock); semaphore có cấu trúc đưa tiến trình vào hàng đợi block() để tránh chờ bận.',
          'Bounded-Buffer với 3 semaphore: mutex = 1 (loại trừ lẫn nhau), empty = n (số ô trống ban đầu), full = 0 (số ô đầy ban đầu). Producer gọi wait(empty) → wait(mutex) → thêm → signal(mutex) → signal(full).',
          'Dining Philosophers: để tránh deadlock có thể cho tối đa 4 triết gia cùng ngồi, lấy cả 2 đũa đồng thời trong vùng găng, hoặc phá đối xứng (triết gia chẵn/lẻ lấy đũa khác chiều).',
          'Monitor: kiểu dữ liệu trừu tượng đảm bảo tại mỗi thời điểm chỉ có 1 tiến trình hoạt động trong monitor; biến điều kiện (condition variable) có x.wait() và x.signal() (không lưu giá trị như semaphore — nếu không ai chờ thì x.signal() không có tác dụng).',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [],
    pitfalls: [
      'Đảo ngược thứ tự wait(mutex) và wait(empty) trong Bounded-Buffer sẽ gây deadlock.',
      'Nhầm signal(S) của Semaphore (luôn tăng S) với x.signal() của Monitor (chỉ đánh thức 1 tiến trình đang chờ trên x, nếu không có ai chờ thì bỏ qua).',
      'Quiz 10: giải pháp chỉ dùng 1 biến turn vi phạm điều kiện Progress (khi turn = j nhưng Pj không muốn vào, Pi vẫn phải chờ dù miền găng đang trống).',
    ],
  },

  'io-systems': {
    overview: 'Bài mở rộng (chỉ lý thuyết, Lecture-13). Nắm chắc sự khác biệt giữa Polling, Interrupt và DMA, phân loại thiết bị và các cơ chế đệm/caching/spooling của nhân.',
    concepts: [
      {
        title: 'Phần cứng I/O: Polling, Interrupt và DMA',
        points: [
          'Polling (busy-waiting): CPU liên tục kiểm tra bit trạng thái thiết bị — lãng phí CPU nếu thiết bị chậm.',
          'Interrupt (ngắt): bộ điều khiển thiết bị phát tín hiệu ngắt khi xong; CPU lưu trạng thái, tra bảng vector ngắt (interrupt vector) để gọi trình xử lý ngắt (ISR) rồi quay lại công việc cũ.',
          'DMA (Direct Memory Access): dùng bộ điều khiển DMA truyền thẳng từng khối dữ liệu lớn giữa thiết bị và RAM mà không qua CPU ở từng byte; chỉ ngắt CPU 1 lần khi truyền xong cả khối.',
        ],
      },
      {
        title: 'Giao diện ứng dụng và dịch vụ I/O của nhân',
        points: [
          'Thiết bị block (ổ cứng): truyền theo khối cố định, hỗ trợ đọc/ghi/seek ngẫu nhiên. Thiết bị character (bàn phím, chuột, cổng nối tiếp): truyền từng luồng ký tự get/put. Thiết bị mạng dùng giao diện socket.',
          'Blocking I/O: tiến trình bị treo tới khi I/O xong. Non-blocking I/O: trả về ngay dữ liệu sẵn có. Asynchronous I/O: tiến trình chạy tiếp và nhận thông báo khi I/O hoàn tất.',
          'Buffering: lưu tạm dữ liệu để xử lý chênh lệch tốc độ / kích thước truyền. Caching: giữ bản sao dữ liệu ở bộ nhớ nhanh hơn để tăng tốc đọc lại. Spooling: lưu tạm đầu ra cho thiết bị không chia sẻ trực tiếp được (như máy in).',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [],
    pitfalls: [
      'Nhầm Buffering với Caching: buffer có thể giữ bản dữ liệu duy nhất đang trên đường truyền; cache luôn là bản sao tốc độ cao của dữ liệu gốc ở tầng chậm hơn.',
      'Nhầm Spooling với Caching: spooling dùng để xếp hàng dùng chung cho thiết bị độc quyền như máy in.',
    ],
  },

  intro: {
    overview: 'Bài mở rộng (chỉ lý thuyết, Lecture-01 & Quiz 1). Ôn nhanh vai trò HĐH, phân loại hệ thống, kiến trúc nhân và cơ chế system call.',
    concepts: [
      {
        title: 'Vai trò HĐH và phân loại hệ thống',
        points: [
          'Máy tính thuần túy (bare hardware) chỉ hiểu trực tiếp mã nhị phân (0/1) và thực hiện lệnh cơ bản; HĐH làm trung gian quản lý tài nguyên (CPU, RAM, đĩa, I/O) và tạo môi trường tiện dụng.',
          'Đa chương trình giữ nhiều tiến trình trong RAM để giảm thời gian CPU rỗi khi chờ I/O; chia sẻ thời gian (time sharing / multitasking) chuyển đổi CPU nhanh tạo tương tác; đa xử lý chạy song song thật trên nhiều lõi/CPU.',
          'Hard real-time tuyệt đối không cho phép trễ hạn; Windows thuộc đa chương trình/đa dụng; macOS thuộc đa dụng; Ubuntu thuộc đa người dùng/đa nhiệm/đa dụng.',
        ],
      },
      {
        title: 'Cấu trúc nhân và System Call',
        points: [
          'Monolithic (nguyên khối): nhanh nhưng phụ thuộc chặt. Layered (phân lớp): dễ gỡ lỗi nhưng thêm chi phí đi qua các lớp. Microkernel (vi nhân): chuyển nhiều dịch vụ ra user space, cách ly tốt nhưng tốn chi phí truyền thông điệp. Hybrid: kết hợp nhiều hướng (Linux: monolithic + loadable modules; macOS: Mach + BSD).',
          'Dual-mode (User mode & Kernel mode): tách đặc quyền để bảo vệ hệ thống. Ứng dụng gọi API thư viện → giao diện system call chuyển vào kernel mode thực hiện dịch vụ.',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [],
    pitfalls: [
      'Nhầm Shell/GUI với Kernel: shell là chương trình giao diện người dùng, không phải nhân HĐH.',
      'Nhầm tốc độ trung bình nhanh với Hard Real-Time.',
    ],
  },

  process: {
    overview: 'Bài mở rộng (chỉ lý thuyết, Lecture-02 & Quiz 4). Ôn vòng đời 5 trạng thái tiến trình, cấu trúc bộ nhớ, PCB và context switch.',
    concepts: [
      {
        title: 'Bố cục bộ nhớ và 5 trạng thái tiến trình',
        points: [
          'Program trên đĩa là thực thể thụ động; Process là chương trình đang thực thi (chủ động). Một chương trình có thể có nhiều tiến trình chạy độc lập.',
          '4 vùng nhớ: Text (mã lệnh), Data (biến toàn cục), Heap (cấp phát động), Stack (biến cục bộ, tham số, địa chỉ trả về).',
          '5 trạng thái: New → Ready → Running → Waiting → Terminated. Lưu ý: khi I/O hoàn tất, tiến trình chuyển từ Waiting về Ready (không nhảy thẳng lên Running).',
        ],
      },
      {
        title: 'PCB, Context Switch và tạo tiến trình',
        points: [
          'PCB (Process Control Block) lưu trạng thái tiến trình, PC, thanh ghi, thông tin lập lịch, bộ nhớ, thống kê và I/O.',
          'Context switch lưu trạng thái tiến trình cũ vào PCB và nạp PCB tiến trình mới — hoàn toàn là chi phí phụ (overhead), hệ thống không làm việc có ích trong lúc chuyển.',
          'UNIX/Linux: fork() nhân bản tiến trình con (trả 0 ở con, PID con ở cha), exec() thay thế mã chương trình, wait() chờ con kết thúc; con xong mà cha chưa wait() gọi là zombie; cha kết thúc trước con gọi là orphan.',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [],
    pitfalls: [
      'Nhầm chuyển trạng thái Waiting → Running: sau khi I/O xong tiến trình luôn về Ready Queue trước.',
      'Nhầm zombie (đã kết thúc nhưng cha chưa wait) với orphan (cha kết thúc trước con).',
    ],
  },

  ipc: {
    overview: 'Bài mở rộng (chỉ lý thuyết, Lecture-03 & Quiz 5). Ôn hai mô hình giao tiếp cơ bản: bộ nhớ chia sẻ và truyền thông điệp.',
    concepts: [
      {
        title: 'Shared Memory vs Message Passing',
        points: [
          'Shared Memory (bộ nhớ chia sẻ): hai tiến trình dùng chung một vùng nhớ. Nhanh hơn sau khi thiết lập (tốc độ bộ nhớ, chỉ gọi system call lúc tạo vùng nhớ), nhưng lập trình viên phải tự đồng bộ truy cập.',
          'Message Passing (truyền thông điệp): trao đổi qua send/receive do nhân quản lý. Dễ cài đặt cho dữ liệu nhỏ và hệ phân tán, không lo xung đột bộ nhớ, nhưng chậm hơn do đi qua system call của nhân.',
        ],
      },
      {
        title: 'Truyền thông trực tiếp/gián tiếp và đồng bộ/bất đồng bộ',
        points: [
          'Direct: chỉ đích danh tiến trình nhận/gửi. Indirect: thông qua mailbox / port.',
          'Blocking send + Blocking receive gọi là Rendezvous (gặp gỡ đồng bộ). Non-blocking cho phép tiến trình tiếp tục chạy ngay.',
          'Ordinary pipe chỉ cho tiến trình có quan hệ cha–con; Named pipe (FIFO) dùng được giữa tiến trình bất kỳ trên cùng máy; Socket cho giao tiếp qua mạng.',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [],
    pitfalls: [
      'Nhầm giữa tốc độ của Shared Memory (nhanh, chỉ cần kernel lúc thiết lập) với Message Passing (mọi thao tác gửi/nhận đều qua kernel).',
    ],
  },
};
