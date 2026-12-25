import { bi } from '../../solvers.js';
import { RAG_GRAPHS } from '../questions.js';

export default [
  {
    title: bi('Bế tắc là gì', 'What a deadlock is'),
    points: [
      bi('**Bế tắc (Deadlock)**: hai hay nhiều tiến trình chờ nhau giải phóng tài nguyên, hoặc chờ theo một vòng tròn, nên không tiến trình nào chạy tiếp được. Nếu không có can thiệp, chúng chờ mãi.', '**Deadlock**: two or more processes wait for each other to release resources, or wait in a circular chain, so none of them can continue. Without intervention they wait forever.'),
      bi('**Ví dụ với khóa file**: A khóa F1 rồi xin mở F2, còn B khóa F2 rồi xin mở F1. Mỗi bên giữ đúng thứ bên kia cần và chỉ nhả sau khi xin được, nên cả hai kẹt.', '**File lock example**: A locks F1 and then asks for F2, while B locks F2 and then asks for F1. Each holds exactly what the other needs and releases it only after its own request succeeds, so both are stuck.'),
      bi('**Trình tự dùng tài nguyên** của một tiến trình: xin (request) → sử dụng (use) → giải phóng (release). Nếu chưa được cấp ở bước xin, tiến trình phải chờ.', '**Order of using a resource**: request → use → release. If the request cannot be granted, the process has to wait.'),
      bi('**Thể hiện (Instance)**: một đơn vị trong nhiều đơn vị giống hệt nhau của cùng một loại tài nguyên, ví dụ hệ có 3 máy in giống nhau. Tiến trình xin một loại tài nguyên thì nhận thể hiện nào cũng được.', '**Instance**: one of several identical units of the same resource type, for example a system with 3 identical printers. A process that requests a resource type can be given any instance of it.'),
    ],
    demo: ['deadlock-conditions', 1, bi('Bốn xe kẹt ở ngã tư', 'Four cars stuck at a crossing')],
    covers: ['dl-05'],
  },
  {
    title: bi('Bốn điều kiện cần của bế tắc (Coffman)', 'The four necessary conditions (Coffman)'),
    points: [
      bi('Bế tắc chỉ có thể xảy ra khi **cả 4 điều kiện xuất hiện đồng thời**. Đây là điều kiện cần: chỉ cần thiếu một điều kiện là chắc chắn không có bế tắc.', 'A deadlock can occur only when **all 4 conditions hold at the same time**. They are necessary conditions: if just one is missing, there is certainly no deadlock.'),
      bi('**Dễ nhầm**: điều kiện thứ ba là **không** trưng dụng (No preemption). Có trưng dụng, hay lập lịch có ngắt (preemption), không phải là điều kiện gây bế tắc, vì khi lấy lại được tài nguyên thì vòng chờ bị phá.', '**Easily confused**: the third condition is **no** preemption. Preemption, or preemptive scheduling, is not a cause of deadlock, because taking resources back breaks the circular wait.'),
      bi('Chờ vòng kéo theo giữ và chờ: tiến trình nằm trong vòng luôn đang giữ một tài nguyên và chờ một tài nguyên khác.', 'Circular wait implies hold and wait: every process in the circle is holding one resource and waiting for another.'),
    ],
    table: {
      headers: [bi('Điều kiện', 'Condition'), bi('Nội dung', 'Meaning')],
      rows: [
        [bi('C1: Loại trừ lẫn nhau (Mutual exclusion)', 'C1: Mutual exclusion'), bi('Tài nguyên đang bị một tiến trình chiếm thì không tiến trình nào khác dùng được', 'While one process holds the resource, no other process can use it')],
        [bi('C2: Giữ và chờ (Hold and wait)', 'C2: Hold and wait'), bi('Tiến trình giữ ít nhất một tài nguyên và chờ thêm tài nguyên đang do tiến trình khác giữ', 'A process holds at least one resource and waits for others held by other processes')],
        [bi('C3: Không trưng dụng, còn gọi là không có đặc quyền (No preemption)', 'C3: No preemption'), bi('Tài nguyên chỉ rỗi khi tiến trình giữ nó tự nguyện trả lại sau khi dùng xong', 'A resource becomes free only when its holder releases it voluntarily after use')],
        [bi('C4: Chờ vòng (Circular wait)', 'C4: Circular wait'), bi('P0 chờ tài nguyên của P1, P1 chờ của P2, ..., Pn chờ của P0', 'P0 waits for a resource of P1, P1 for one of P2, ..., Pn for one of P0')],
      ],
    },
    demo: ['deadlock-conditions', 6, bi('Chờ vòng, đủ cả bốn điều kiện', 'Circular wait, all four conditions')],
    covers: ['dl-05', 'unv-18', 'dl-x13'],
  },
  {
    title: bi('Đồ thị cấp phát tài nguyên (RAG)', 'Resource allocation graph (RAG)'),
    points: [
      bi('**RAG** là đồ thị **có hướng** G = (V, E) dùng để mô tả chính xác ai đang giữ gì và ai đang chờ gì. Tập đỉnh V gồm hai tập rời nhau: tập tiến trình P và tập **loại** tài nguyên R.', '**RAG** is a **directed** graph G = (V, E) that describes exactly who holds what and who waits for what. The vertex set V consists of two disjoint sets: the processes P and the resource **types** R.'),
      bi('**Mẹo nhớ hướng cung**: mũi tên ra khỏi tiến trình là đang xin, mũi tên đi vào tiến trình là đã được cấp. Khi yêu cầu được đáp ứng, cung yêu cầu đổi thành cung cấp phát; khi tiến trình trả tài nguyên, cung cấp phát bị xóa.', '**How to remember the direction**: an arrow leaving a process is a request, an arrow entering a process is an allocation. When a request is granted, the request edge becomes an assignment edge; when the process releases the resource, the assignment edge is removed.'),
    ],
    table: {
      headers: [bi('Ký hiệu', 'Symbol'), bi('Ý nghĩa', 'Meaning')],
      rows: [
        [bi('Hình tròn', 'Circle'), bi('Tiến trình Pi', 'Process Pi')],
        [bi('Hình chữ nhật', 'Rectangle'), bi('Loại tài nguyên Rj', 'Resource type Rj')],
        [bi('Mỗi chấm trong hình chữ nhật', 'Each dot inside a rectangle'), bi('Một thể hiện (instance) của Rj', 'One instance of Rj')],
        ['Pi → Rj', bi('Cung yêu cầu (request edge): Pi đang xin một thể hiện của Rj', 'Request edge: Pi is requesting one instance of Rj')],
        ['Rj → Pi', bi('Cung cấp phát (assignment edge): một thể hiện của Rj đã được cấp cho Pi', 'Assignment edge: one instance of Rj has been allocated to Pi')],
      ],
    },
    demo: ['deadlock-conditions', 2, bi('Vẽ thành đồ thị RAG', 'Drawing it as a RAG')],
    covers: ['dl-x6'],
  },
  {
    title: bi('Đọc bế tắc từ chu trình trong RAG', 'Reading deadlock from cycles in a RAG'),
    points: [
      bi('**Vì sao nhiều thể hiện thì chưa chắc**: một tiến trình nằm ngoài chu trình có thể đang giữ một thể hiện khác của tài nguyên đó. Khi nó dùng xong và trả lại, một tiến trình trong chu trình được cấp và chu trình tan.', '**Why several instances leave it open**: a process outside the cycle may hold another instance of that resource. When it finishes and releases it, a process in the cycle gets it and the cycle disappears.'),
      bi('**Ví dụ có chu trình mà không bế tắc**: P1 → R1 → P3 → R2 → P1, nhưng P4 đứng ngoài đang giữ một thể hiện của R2. P4 trả R2 thì P3 được cấp và chạy tiếp.', '**Example of a cycle without deadlock**: P1 → R1 → P3 → R2 → P1, but P4, outside the cycle, holds one instance of R2. When P4 releases it, P3 gets it and continues.'),
      bi('**Ví dụ có bế tắc**: P1 → R1 → P2 → R2 → P3 → R3 → P1. Mọi thể hiện của R1, R2, R3 đều do chính các tiến trình đang chờ trong nhóm giữ, nên không ai trả được gì.', '**Example with deadlock**: P1 → R1 → P2 → R2 → P3 → R3 → P1. All instances of R1, R2, R3 are held by the waiting processes of the group themselves, so nobody can release anything.'),
      bi('Tiến trình chờ tài nguyên của một tiến trình trong chu trình bế tắc cũng bị kẹt theo, dù bản thân nó **không nằm trên** chu trình.', 'A process waiting for a resource held by a process in a deadlock cycle is stuck as well, even though it is **not on** the cycle itself.'),
    ],
    table: {
      headers: [bi('Đồ thị', 'Graph'), bi('Kết luận', 'Conclusion')],
      rows: [
        [bi('Không có chu trình', 'No cycle'), bi('Chắc chắn không có bế tắc', 'Certainly no deadlock')],
        [bi('Có chu trình, mỗi loại tài nguyên trong chu trình chỉ có 1 thể hiện', 'Cycle, every resource type in it has 1 instance'), bi('Chắc chắn bế tắc (điều kiện cần và đủ)', 'Certainly deadlock (necessary and sufficient)')],
        [bi('Có chu trình, có loại tài nguyên nhiều thể hiện', 'Cycle, some resource type has several instances'), bi('Có thể bế tắc (cần nhưng không đủ)', 'Possible deadlock (necessary but not sufficient)')],
      ],
    },
    visual: { kind: 'rag', data: Object.entries(RAG_GRAPHS).map(([id, graph]) => ({ label: `(${id})`, ...graph })) },
    covers: ['dl-x6', 'dl-x12', 'unv-63', 'dl-x14', 'dl-x15'],
  },
  {
    title: bi('Các phương pháp xử lý bế tắc', 'Methods for handling deadlocks'),
    points: [
      bi('Có **3 hướng**: (1) dùng giao thức để hệ thống không bao giờ rơi vào bế tắc, gồm **ngăn chặn (prevention)** và **tránh (avoidance)**; (2) cho phép bế tắc xảy ra rồi **phát hiện và khôi phục**; (3) **bỏ qua**, xem như bế tắc không bao giờ xuất hiện.', 'There are **3 approaches**: (1) use a protocol so that the system never enters deadlock, which means **prevention** or **avoidance**; (2) let deadlock happen, then **detect it and recover**; (3) **ignore** it, as if deadlocks never occurred.'),
      bi('**Unix và Windows chọn cách bỏ qua.** Bế tắc hiếm khi xảy ra, trong khi ngăn chặn, tránh hay phát hiện đều tốn chi phí thường xuyên. Các hệ này không chạy Banker trước mỗi lần cấp phát và không cấm tiến trình giữ nhiều tài nguyên.', '**Unix and Windows ignore the problem.** Deadlocks are rare, while prevention, avoidance and detection all have a constant cost. These systems do not run the Banker algorithm before each allocation and do not forbid a process to hold several resources.'),
      bi('**Prevention và avoidance đều hành động trước khi có bế tắc.** Xử lý sau khi bế tắc đã xảy ra là việc của phát hiện và khôi phục.', '**Prevention and avoidance both act before a deadlock exists.** Acting after it has happened is the job of detection and recovery.'),
    ],
    table: {
      headers: [bi('Khía cạnh', 'Aspect'), bi('Ngăn chặn (Prevention)', 'Prevention'), bi('Tránh (Avoidance)', 'Avoidance')],
      rows: [
        [bi('Cách làm', 'How'), bi('Phá ít nhất một trong 4 điều kiện cần', 'Break at least one of the 4 necessary conditions'), bi('Xét trạng thái trước mỗi lần cấp phát, chỉ cấp khi vẫn an toàn', 'Check the state before each allocation, grant only if it stays safe')],
        [bi('Tính chất', 'Nature'), bi('Tĩnh: quy tắc đặt sẵn cho cách xin tài nguyên', 'Static: fixed rules on how to request'), bi('Động: quyết định theo trạng thái hiện tại', 'Dynamic: decided from the current state')],
        [bi('Thông tin cần trước', 'Information needed in advance'), bi('Nói chung không cần (trừ cách cấp toàn bộ tài nguyên trước khi chạy)', 'Generally none (except when all resources are granted before the start)'), bi('Cần nhu cầu tối đa hoặc cung báo trước', 'Maximum demand or claim edges needed')],
        [bi('Số thể hiện', 'Number of instances'), bi('Bất kỳ', 'Any'), bi('Một thể hiện: đồ thị; nhiều thể hiện: Banker', 'One: graph algorithm; several: Banker')],
      ],
    },
    covers: ['dl-x1', 'dl-x2'],
  },
  {
    title: bi('Ngăn chặn: phá C1 và C2', 'Prevention: breaking C1 and C2'),
    points: [
      bi('**Ngăn chặn (Deadlock prevention)**: làm cho ít nhất một trong C1, C2, C3, C4 không bao giờ thỏa mãn. Phương pháp có tính tĩnh, vì quy tắc được đặt sẵn chứ không xét trạng thái lúc chạy.', '**Deadlock prevention**: make sure at least one of C1, C2, C3, C4 can never hold. The method is static, because the rules are fixed beforehand and do not look at the run-time state.'),
      bi('**Phá C1 (loại trừ lẫn nhau) rất khó**, vì luôn có tài nguyên không thể dùng chung, ví dụ máy in; với chúng, loại trừ lẫn nhau là bắt buộc. Tài nguyên dùng chung được, như file chỉ đọc, thì không cần loại trừ và không gây bế tắc.', '**Breaking C1 (mutual exclusion) is hard**, because there are always resources that cannot be shared, such as a printer; for them mutual exclusion is mandatory. Sharable resources, such as read-only files, need no exclusion and do not cause deadlock.'),
      bi('**Phá C2 (giữ và chờ), cách 1**: tiến trình chỉ được xin tài nguyên khi nó **không giữ** tài nguyên nào. Muốn xin thêm thì phải trả hết những gì đang giữ.', '**Breaking C2 (hold and wait), way 1**: a process may request resources only when it **holds none**. To ask for more, it must first release everything it holds.'),
      bi('**Phá C2, cách 2**: tiến trình chỉ được chạy khi đã được cấp **toàn bộ** tài nguyên cần thiết. Nó không phải xin thêm giữa chừng nên không bao giờ vừa giữ vừa chờ.', '**Breaking C2, way 2**: a process may run only after it has been given **all** the resources it needs. It never asks for more midway, so it never holds and waits at the same time.'),
      bi('**Cái giá của việc phá C2**: tài nguyên bị giữ lâu mà ít dùng, và tiến trình cần nhiều tài nguyên phổ biến có thể bị đói (starvation).', '**The price of breaking C2**: resources are held for long while hardly used, and a process that needs several popular resources may starve.'),
      bi('**Dễ nhầm**: đánh số tài nguyên là cách phá C4, không phải C2; kiểm tra trạng thái an toàn là tránh bế tắc, không phải ngăn chặn.', '**Easily confused**: numbering the resources breaks C4, not C2; checking for a safe state is avoidance, not prevention.'),
    ],
    demo: ['deadlock-prevention', 3, bi('Xin mọi thứ cùng lúc', 'Asking for everything at once')],
    covers: ['dl-x3', 'dl-x4'],
  },
  {
    title: bi('Ngăn chặn: phá C3 (không trưng dụng)', 'Prevention: breaking C3 (no preemption)'),
    points: [
      bi('**Quy tắc áp lên tiến trình đang xin**: nếu P đang giữ R1, ..., Rn-1 và xin thêm Rn mà chưa được cấp ngay, hệ thống **thu hồi mọi tài nguyên P đang giữ**.', '**Rule applied to the requesting process**: if P holds R1, ..., Rn-1 and requests Rn, which cannot be granted at once, the system **takes back everything P holds**.'),
      bi('Các tài nguyên bị thu hồi được thêm vào danh sách những thứ P đang chờ. P chỉ chạy tiếp khi lấy lại được cả tài nguyên cũ lẫn tài nguyên mới; P không bị kết thúc và cũng không phải chạy lại từ đầu.', 'The resources taken back are added to the list P is waiting for. P continues only when it regains the old resources and gets the new one; it is not terminated and does not restart from the beginning.'),
      bi('**Biến thể lấy từ tiến trình đang chờ**: khi P xin tài nguyên, nếu rỗi thì cấp. Nếu đang do Q giữ và Q lại đang chờ tài nguyên khác thì thu hồi của Q để cấp cho P. Nếu không thuộc hai trường hợp đó thì P phải chờ.', '**Variant that takes from a waiting process**: when P requests resources, grant them if they are free. If they are held by Q and Q is itself waiting for something else, take them from Q and give them to P. Otherwise P has to wait.'),
      bi('Chỉ thu hồi từ tiến trình **đang chờ**, không giật tài nguyên của tiến trình đang sử dụng nó. Vì vậy cách này hợp với tài nguyên dễ lưu và phục hồi trạng thái như thanh ghi CPU, bộ nhớ, còn máy in thì không.', 'Resources are taken only from a **waiting** process, never from one that is actively using them. The method therefore suits resources whose state is easy to save and restore, such as CPU registers and memory, but not printers.'),
    ],
    covers: ['dl-x5'],
  },
  {
    title: bi('Ngăn chặn: phá C4 (chờ vòng)', 'Prevention: breaking C4 (circular wait)'),
    points: [
      bi('**Đánh số thứ tự tài nguyên**: gán cho mỗi loại tài nguyên một số nguyên dương duy nhất qua ánh xạ 1-1 f: R → N, và bắt mọi tiến trình xin theo **thứ tự tăng dần**. Ví dụ f(ổ cứng) = 1, f(băng từ) = 5, f(máy in) = 11.', '**Number the resources**: give each resource type a unique positive integer through a one-to-one mapping f: R → N, and make every process request in **increasing order**. Example: f(disk) = 1, f(tape) = 5, f(printer) = 11.'),
      bi('**Giao thức**: khi chưa giữ gì, P được xin một hay nhiều thể hiện của một loại Ri bất kỳ. Sau đó P chỉ được xin Rj nếu f(Rj) > f(Ri). Nói cách khác, muốn xin Rj thì P phải đã trả mọi Ri có f(Ri) ≥ f(Rj).', '**Protocol**: while holding nothing, P may request one or more instances of any type Ri. After that P may request Rj only if f(Rj) > f(Ri). Put differently, to request Rj, P must have released every Ri with f(Ri) ≥ f(Rj).'),
      bi('Nếu cần nhiều loại tài nguyên, P phải xin lần lượt từng loại theo thứ tự đó, ví dụ xin ổ cứng trước rồi mới xin máy in.', 'If P needs several resource types, it must request them one type after another in that order, for example the disk first and then the printer.'),
      bi('**Vì sao đúng (phản chứng)**: giả sử có vòng chờ P0, ..., Pn, trong đó Pi chờ Ri do Pi+1 giữ. Pi+1 đang giữ Ri mà lại xin Ri+1 nên f(Ri) < f(Ri+1). Đi hết vòng sẽ có f(R0) < f(R1) < ... < f(Rn) < f(R0), điều vô lý.', '**Why it works (by contradiction)**: suppose there is a circular wait P0, ..., Pn where Pi waits for Ri held by Pi+1. Pi+1 holds Ri and requests Ri+1, so f(Ri) < f(Ri+1). Going around the circle gives f(R0) < f(R1) < ... < f(Rn) < f(R0), which is impossible.'),
      bi('**Ưu điểm của ngăn chặn nói chung**: chắc chắn không có bế tắc vì một điều kiện cần luôn bị phá.', '**Advantage of prevention in general**: deadlock is ruled out for certain, because one necessary condition is always broken.'),
      bi('**Nhược điểm của ngăn chặn nói chung**: giảm khả năng tận dụng tài nguyên, giảm thông lượng của hệ thống và không mềm dẻo.', '**Disadvantages of prevention in general**: lower resource utilization, lower system throughput, and little flexibility.'),
    ],
    demo: ['deadlock-prevention', 2, bi('Đánh số tài nguyên', 'Numbering the resources')],
    covers: ['dl-07', 'dl-x3', 'unv-20'],
  },
  {
    title: bi('Tránh bế tắc: ý tưởng', 'Deadlock avoidance: the idea'),
    points: [
      bi('**Tránh bế tắc (Deadlock avoidance)**: dùng thêm thông tin về cách tiến trình sẽ xin tài nguyên để quyết định có cấp hay không, sao cho bế tắc không xảy ra.', '**Deadlock avoidance**: use extra information about how processes will request resources to decide whether to grant a request, so that deadlock never occurs.'),
      bi('**Cách đơn giản và hiệu quả nhất**: mỗi tiến trình khai báo trước số thể hiện tối đa của mỗi loại tài nguyên mà nó sẽ dùng.', '**The simplest and most useful way**: each process declares in advance the maximum number of instances of each resource type it will use.'),
      bi('**Trạng thái cấp phát tài nguyên** gồm ba phần: số tài nguyên rỗi, số tài nguyên đã cấp, và nhu cầu tối đa của các tiến trình.', '**The resource-allocation state** has three parts: the free resources, the allocated resources, and the maximum demands of the processes.'),
      bi('Thuật toán kiểm tra trạng thái này một cách **động**, ở mỗi yêu cầu, để bảo đảm chờ vòng không thể xuất hiện. Hệ quả là tiến trình có thể phải chờ **dù tài nguyên đang rỗi**, nếu cấp thì trạng thái không còn an toàn.', 'The algorithm examines this state **dynamically**, at each request, to make sure a circular wait can never appear. As a result a process may have to wait **even though the resource is free**, when granting it would make the state unsafe.'),
      bi('Có hai thuật toán: **đồ thị cấp phát tài nguyên** (mỗi loại 1 thể hiện) và **Banker** (nhiều thể hiện).', 'There are two algorithms: the **resource-allocation-graph algorithm** (1 instance per type) and the **Banker algorithm** (several instances).'),
    ],
    covers: ['dl-x2', 'dl-x8'],
  },
  {
    title: bi('Trạng thái an toàn và thứ tự an toàn', 'Safe state and safe sequence'),
    points: [
      bi('**Trạng thái an toàn (Safe state)**: hệ thống có thể cấp tài nguyên cho các tiến trình theo một thứ tự nào đó mà vẫn tránh được bế tắc. Trạng thái là an toàn **khi và chỉ khi** tồn tại ít nhất một thứ tự an toàn.', '**Safe state**: the system can allocate resources to the processes in some order and still avoid deadlock. A state is safe **if and only if** at least one safe sequence exists.'),
      bi('**Thứ tự an toàn (Safe sequence)** <P1, ..., Pn>: với mỗi Pi, nhu cầu còn lại của Pi đáp ứng được bằng tài nguyên đang rỗi cộng với tài nguyên do mọi Pj đứng trước (j < i) đang giữ. Pi chờ các tiến trình trước xong, nhận đủ, chạy xong rồi trả lại cho tiến trình sau.', '**Safe sequence** <P1, ..., Pn>: for each Pi, its remaining demand can be met with the free resources plus those held by all earlier Pj (j < i). Pi waits for the earlier ones to finish, gets what it needs, finishes and returns everything for the next one.'),
      bi('**An toàn thì không thể bế tắc**, kể cả khi mọi tiến trình cùng xin tới mức Max, vì vẫn còn một thứ tự để tất cả chạy xong.', '**Safe means no deadlock**, even if all processes request up to their Max, because there is still an order in which all of them finish.'),
      bi('**Không an toàn (Unsafe) chưa phải là bế tắc**: nó chỉ có nghĩa là hệ thống không còn bảo đảm tránh được bế tắc. Nếu các tiến trình không xin tới mức tối đa hoặc trả sớm thì vẫn có thể xong hết.', '**Unsafe is not yet deadlock**: it only means the system can no longer guarantee avoiding one. If processes do not ask for their maximum, or release early, all may still finish.'),
      bi('**Quan hệ bao hàm**: mọi trạng thái bế tắc đều không an toàn, nên tập bế tắc là tập con của tập không an toàn; tập an toàn và tập bế tắc không giao nhau.', '**Inclusion**: every deadlocked state is unsafe, so the deadlocked states are a subset of the unsafe ones; safe and deadlocked states never overlap.'),
      bi('Một lần cấp phát tưởng như vô hại cũng có thể đưa hệ từ an toàn sang không an toàn; thuật toán tránh bế tắc phải từ chối lần cấp đó và cho tiến trình chờ.', 'One allocation that looks harmless can move the system from safe to unsafe; an avoidance algorithm must refuse it and let the process wait.'),
    ],
    figure: 'safeStates',
    demo: ['deadlock-prevention', 4, bi('Trạng thái an toàn', 'Safe states')],
    covers: ['dl-06'],
  },
  {
    title: bi('Thuật toán đồ thị cấp phát tài nguyên (tránh bế tắc)', 'Resource-allocation-graph algorithm (avoidance)'),
    points: [
      bi('**Điều kiện áp dụng**: mỗi loại tài nguyên chỉ có **1 thể hiện**. Khi đó có chu trình là không an toàn, không có chu trình là an toàn.', '**When it applies**: every resource type has only **1 instance**. Then a cycle means unsafe and no cycle means safe.'),
      bi('**Cung báo trước (Claim edge)** Pi → Rj, vẽ **nét đứt**: Pi **có thể sẽ** xin Rj trong tương lai. Nó cùng hướng với cung yêu cầu nhưng chưa phải là đang xin, nên Pi chưa bị chặn.', '**Claim edge** Pi → Rj, drawn as a **dashed line**: Pi **may** request Rj in the future. It points the same way as a request edge, but nothing has been requested yet, so Pi is not blocked.'),
      bi('**Vòng đời của cung**: cung báo trước (nét đứt) → khi Pi xin thì thành cung yêu cầu (nét liền) → khi được cấp thì đảo hướng thành cung cấp phát Rj → Pi → khi Pi trả tài nguyên thì trở lại cung báo trước.', '**Life of an edge**: claim edge (dashed) → when Pi requests, request edge (solid) → when granted, reversed into the assignment edge Rj → Pi → when Pi releases the resource, claim edge again.'),
      bi('**Phải khai báo trước khi chạy**: mọi cung báo trước phải có sẵn trên đồ thị. Có thể nới lỏng: được thêm cung báo trước Pi → Rj khi mọi cung gắn với Pi lúc đó đều là cung báo trước.', '**Claims are made before running**: all claim edges must already be in the graph. This can be relaxed: a claim edge Pi → Rj may be added as long as all edges attached to Pi at that time are claim edges.'),
      bi('**Quy tắc cấp phát**: chỉ cấp Rj cho Pi nếu đổi cung thành Rj → Pi mà **không tạo ra chu trình** (tính cả cung báo trước). Tạo ra chu trình thì Pi phải chờ, dù Rj đang rỗi.', '**Granting rule**: give Rj to Pi only if turning the edge into Rj → Pi **creates no cycle** (claim edges included). If it creates one, Pi must wait even though Rj is free.'),
      bi('**Ví dụ**: P1 giữ R1, P2 đang xin R1, và cả hai đều báo trước R2. Nếu cấp R2 đang rỗi cho P2 thì có chu trình P1 → R2 → P2 → R1 → P1, nên hệ không an toàn và không được cấp.', '**Example**: P1 holds R1, P2 is requesting R1, and both have claimed R2. Giving the free R2 to P2 creates the cycle P1 → R2 → P2 → R1 → P1, so the state would be unsafe and the request is refused.'),
      bi('Tìm chu trình với n tiến trình tốn **O(n²)** cho mỗi lần kiểm tra.', 'Looking for a cycle with n processes costs **O(n²)** per check.'),
    ],
    figure: 'claimEdges',
    covers: ['dl-x7', 'dl-x8'],
  },
  {
    title: bi('Banker: ý tưởng và dữ liệu', 'Banker algorithm: idea and data'),
    points: [
      bi('**Khi nào dùng Banker**: khi có loại tài nguyên gồm **nhiều thể hiện**, vì lúc đó thuật toán đồ thị không còn đúng. Banker vẫn chạy được với một thể hiện nhưng **kém hiệu quả hơn** thuật toán đồ thị.', '**When to use Banker**: when some resource type has **several instances**, because the graph algorithm is no longer valid then. Banker also works with one instance but is **less efficient** than the graph algorithm.'),
      bi('**Tên gọi** từ ngân hàng: không bao giờ cho vay tiền theo cách khiến sau này không đáp ứng nổi nhu cầu của tất cả khách hàng.', '**The name** comes from banking: never lend money in a way that later makes it impossible to meet the needs of all customers.'),
      bi('**Bắt buộc biết trước Max.** Không biết nhu cầu tối đa thì không tính được Need và không dùng được Banker. Đây là thuật toán **tránh** bế tắc, chạy trước khi cấp, không phải để gỡ bế tắc đã xảy ra.', '**Max must be known in advance.** Without the maximum demand, Need cannot be computed and Banker cannot be used. It is an **avoidance** algorithm that runs before allocation, not a way out of an existing deadlock.'),
      bi('**So sánh vector**: X ≤ Y khi X[i] ≤ Y[i] với **mọi** i. Chỉ cần một loại tài nguyên bị thiếu là điều kiện sai.', '**Comparing vectors**: X ≤ Y when X[i] ≤ Y[i] for **every** i. One missing resource type is enough to make it false.'),
      bi('Giá trị của các biến thay đổi theo trạng thái hệ thống, riêng Max do tiến trình khai báo ban đầu.', 'The values change with the state of the system, while Max is what the processes declared at the start.'),
    ],
    table: {
      headers: [bi('Biến (n tiến trình, m loại)', 'Variable (n processes, m types)'), bi('Kích thước', 'Size'), bi('Ý nghĩa', 'Meaning')],
      rows: [
        ['`Available[j] = k`', 'm', bi('Rj còn k thể hiện rỗi', 'k instances of Rj are free')],
        ['`Max[i][j] = k`', 'n × m', bi('Pi yêu cầu nhiều nhất k thể hiện của Rj', 'Pi requests at most k instances of Rj')],
        ['`Allocation[i][j] = k`', 'n × m', bi('Pi đang được cấp k thể hiện của Rj', 'Pi currently holds k instances of Rj')],
        ['`Need[i][j] = k`', 'n × m', bi('Pi có thể cần thêm k thể hiện; Need = Max − Allocation', 'Pi may need k more instances; Need = Max − Allocation')],
        ['`Request[i][j] = k`', 'n × m', bi('Pi đang xin k thể hiện của Rj', 'Pi is requesting k instances of Rj')],
        ['`Work`', 'm', bi('Tài nguyên rỗi tạm tính khi chạy thử', 'Free resources during the simulated run')],
        ['`Finish[i]`', 'n', bi('Pi đã được xem là chạy xong hay chưa', 'Whether Pi is considered finished')],
      ],
    },
    covers: ['dl-x8', 'unv-62', 'unv-64'],
  },
  {
    title: bi('Banker: thuật toán kiểm tra an toàn', 'Banker: the safety algorithm'),
    points: [
      bi('**Mục đích**: trả lời trạng thái hiện tại có an toàn không, bằng cách thử tìm một thứ tự để mọi tiến trình chạy xong.', '**Purpose**: decide whether the current state is safe by trying to find an order in which every process finishes.'),
      bi('**Vì sao cộng Allocation chứ không cộng Max hay Need**: khi Pi xong, nó trả lại toàn bộ; phần Need vừa mượn thêm lấy từ Work rồi trả về Work, nên phần tăng thực sự chỉ là những gì Pi đang giữ.', '**Why Allocation is added, not Max or Need**: when Pi finishes it returns everything; the extra Need was borrowed from Work and goes back to Work, so the real gain is only what Pi already held.'),
      bi('**Độ phức tạp O(m·n²)**: có tới n lượt, mỗi lượt duyệt tối đa n tiến trình và mỗi lần so sánh m loại tài nguyên.', '**Complexity O(m·n²)**: there are up to n rounds, each round scans up to n processes, and each comparison covers m resource types.'),
      bi('Có thể tồn tại nhiều thứ tự an toàn khác nhau; chỉ cần tìm được một là đủ kết luận an toàn.', 'Several different safe sequences may exist; finding one is enough to conclude the state is safe.'),
    ],
    table: {
      headers: [bi('Bước', 'Step'), bi('Việc làm', 'Action'), bi('Để làm gì', 'Purpose')],
      rows: [
        ['1', bi('`Work = Available`, `Finish[i] = false` với mọi i', '`Work = Available`, `Finish[i] = false` for all i'), bi('Bắt đầu từ tài nguyên rỗi, chưa ai xong', 'Start from the free resources, nobody finished')],
        ['2', bi('Tìm i có `Finish[i] == false` và `Need[i] <= Work`; không có thì sang bước 4', 'Find i with `Finish[i] == false` and `Need[i] <= Work`; if none, go to step 4'), bi('Tìm tiến trình chắc chắn chạy xong được', 'Find a process that can surely finish')],
        ['3', bi('`Work = Work + Allocation[i]`, `Finish[i] = true`, quay lại bước 2', '`Work = Work + Allocation[i]`, `Finish[i] = true`, back to step 2'), bi('Pi xong và trả lại mọi thứ đang giữ', 'Pi finishes and returns all it holds')],
        ['4', bi('Mọi `Finish[i] == true` thì an toàn, ngược lại không an toàn', 'If all `Finish[i] == true` the state is safe, otherwise unsafe'), bi('Kết luận', 'Conclusion')],
      ],
    },
    demo: ['deadlock-prevention', 5, bi('Banker tìm chuỗi an toàn', 'The banker finds a safe order')],
    covers: ['dl-08', 'unv-16'],
  },
  {
    title: bi('Banker: thuật toán yêu cầu tài nguyên', 'Banker: the resource-request algorithm'),
    points: [
      bi('**Ba kết cục khác nhau**: vượt Need là **lỗi**, vượt Available là **chờ**, còn đủ cả hai mà cấp thử thấy không an toàn cũng là **chờ**.', '**Three different outcomes**: exceeding Need is an **error**, exceeding Available means **wait**, and passing both but turning out unsafe in the trial also means **wait**.'),
      bi('Banker không bao giờ lấy tài nguyên của tiến trình khác để đáp ứng yêu cầu, và không cấp thử khi chưa qua được bước 1 và bước 2.', 'Banker never takes resources from another process to satisfy a request, and it does no trial allocation before steps 1 and 2 have passed.'),
      bi('**Tài nguyên rỗi đủ chưa có nghĩa là được cấp**: yêu cầu còn phải giữ hệ ở trạng thái an toàn.', '**Enough free resources does not mean the request is granted**: it must also keep the system in a safe state.'),
    ],
    table: {
      headers: [bi('Bước', 'Step'), bi('Kiểm tra', 'Check'), bi('Nếu sai', 'If it fails')],
      rows: [
        ['1', '`Request[i] <= Need[i]`', bi('Báo lỗi: xin quá nhu cầu tối đa đã khai báo', 'Error: more than the declared maximum')],
        ['2', '`Request[i] <= Available`', bi('Pi phải chờ: chưa đủ tài nguyên rỗi', 'Pi waits: not enough free resources')],
        ['3', bi('Cấp thử: Available giảm, Allocation[i] tăng, Need[i] giảm đúng bằng Request[i]; rồi chạy kiểm tra an toàn', 'Trial: Available decreases, Allocation[i] increases, Need[i] decreases by Request[i]; then run the safety algorithm'), bi('Không an toàn: Pi chờ, khôi phục trạng thái cũ. An toàn: cấp thật', 'Unsafe: Pi waits and the old state is restored. Safe: really granted')],
      ],
    },
    demo: ['deadlock-prevention', 6, bi('Cấp thì không an toàn, nên phải chờ', 'Granting is unsafe, so wait')],
    covers: ['dl-x9', 'unv-65'],
  },
  {
    title: bi('Phát hiện bế tắc: đồ thị chờ (1 thể hiện)', 'Detection: wait-for graph (1 instance)'),
    points: [
      bi('**Khi nào cần phát hiện**: khi hệ thống không ngăn chặn cũng không tránh bế tắc. Khi đó cần hai thứ: thuật toán kiểm tra xem có bế tắc không, và thuật toán khôi phục nếu có.', '**When detection is needed**: when the system neither prevents nor avoids deadlock. It then needs two things: an algorithm that checks whether a deadlock exists, and one that recovers from it.'),
      bi('**Đồ thị chờ (Wait-for graph)**: lấy từ RAG bằng cách bỏ các đỉnh tài nguyên và nối các cung liên quan. Cung Pi → Pj nghĩa là Pi đang chờ Pj trả tài nguyên mà Pi cần.', '**Wait-for graph**: obtained from the RAG by removing the resource vertices and joining the related edges. An edge Pi → Pj means Pi is waiting for Pj to release a resource Pi needs.'),
      bi('Cung Pi → Pj tồn tại **khi và chỉ khi** RAG có cả hai cung Pi → Rq và Rq → Pj với cùng một tài nguyên Rq.', 'The edge Pi → Pj exists **if and only if** the RAG has both edges Pi → Rq and Rq → Pj for the same resource Rq.'),
      bi('**Có chu trình là đủ để kết luận bế tắc**, vì đồ thị chờ chỉ dùng khi mỗi loại tài nguyên có 1 thể hiện. Nếu có tài nguyên nhiều thể hiện thì không dùng được cách này.', '**A cycle is enough to conclude deadlock**, because the wait-for graph is used only when each resource type has 1 instance. If some resource has several instances, this method does not apply.'),
      bi('**Cách vận hành**: hệ thống luôn cập nhật đồ thị chờ và định kỳ chạy thuật toán tìm chu trình, tốn O(n²) với n tiến trình.', '**Operation**: the system keeps the wait-for graph up to date and periodically runs a cycle-detection algorithm, which costs O(n²) for n processes.'),
      bi('Điều kiện này không liên quan tới việc khai báo nhu cầu tối đa, cũng không liên quan tới số tiến trình có bằng số loại tài nguyên hay không.', 'This has nothing to do with declaring maximum demands, nor with whether the number of processes equals the number of resource types.'),
    ],
    demo: ['deadlock-detection', 3, bi('Tìm chu trình trong đồ thị chờ', 'Finding the cycle in the wait-for graph')],
    covers: ['dl-x12'],
  },
  {
    title: bi('Phát hiện bế tắc: nhiều thể hiện', 'Detection: several instances'),
    points: [
      bi('**Dữ liệu**: `Available`, `Allocation` và `Request` (yêu cầu **hiện tại** của mỗi tiến trình). Không dùng Max hay Need, vì mục đích là xem lúc này có bế tắc không chứ không dự đoán tương lai.', '**Data**: `Available`, `Allocation` and `Request` (the **current** request of each process). Max and Need are not used, because the aim is to see whether there is a deadlock now, not to predict the future.'),
      bi('**Các bước**: (1) `Work = Available`; `Finish[i] = false` nếu `Allocation[i] != 0`, ngược lại `true`. (2) Tìm i có `Finish[i] == false` và `Request[i] <= Work`. (3) `Work = Work + Allocation[i]`, `Finish[i] = true`, quay lại bước 2. (4) Còn `Finish[i] == false` thì hệ đang bế tắc và chính Pi bị bế tắc.', '**Steps**: (1) `Work = Available`; `Finish[i] = false` if `Allocation[i] != 0`, otherwise `true`. (2) Find i with `Finish[i] == false` and `Request[i] <= Work`. (3) `Work = Work + Allocation[i]`, `Finish[i] = true`, back to step 2. (4) If some `Finish[i] == false`, the system is deadlocked and Pi itself is deadlocked.'),
      bi('**Vì sao tiến trình không giữ gì có `Finish = true` ngay**: nó không giữ tài nguyên nào nên không ai phải chờ nó, nó không thể là một mắt xích của bế tắc.', '**Why a process holding nothing starts with `Finish = true`**: nobody waits for it, since it holds no resource, so it cannot be a link in a deadlock.'),
      bi('**Chạy thuật toán bao lâu một lần** phụ thuộc hai yếu tố: bế tắc xảy ra thường xuyên đến mức nào, và bao nhiêu tiến trình bị ảnh hưởng.', '**How often to run it** depends on two things: how often deadlocks occur, and how many processes are affected.'),
      bi('**Chạy định kỳ**: ít tốn CPU, nhưng lúc phát hiện có thể đã có nhiều chu trình và không biết tiến trình hay yêu cầu nào gây ra bế tắc. **Chạy ở mỗi yêu cầu cấp phát**: biết ngay thủ phạm nhưng tốn nhiều CPU.', '**Running periodically**: cheap in CPU time, but by then there may be many cycles and it is impossible to tell which process or request caused the deadlock. **Running at every allocation request**: the culprit is known at once, but it costs much CPU time.'),
    ],
    table: {
      headers: [bi('Khía cạnh', 'Aspect'), bi('Kiểm tra an toàn (Banker)', 'Safety check (Banker)'), bi('Phát hiện bế tắc', 'Deadlock detection')],
      rows: [
        [bi('So Work với', 'Work is compared with'), bi('Need: nhu cầu có thể xin thêm', 'Need: what may still be requested'), bi('Request: yêu cầu đang có', 'Request: what is requested now')],
        [bi('Work khởi tạo', 'Initial Work'), 'Available', 'Available'],
        [bi('Finish khởi tạo', 'Initial Finish'), bi('Tất cả là false', 'All false'), bi('true nếu không giữ gì, còn lại false', 'true if it holds nothing, otherwise false')],
        [bi('Còn Finish = false', 'Some Finish = false'), bi('Không an toàn', 'Unsafe'), bi('Đang bế tắc', 'Deadlocked now')],
        [bi('Độ phức tạp', 'Complexity'), 'O(m·n²)', 'O(m·n²)'],
      ],
    },
    covers: ['dl-x10', 'dl-08'],
  },
  {
    title: bi('Khôi phục khi có bế tắc', 'Recovery from deadlock'),
    points: [
      bi('Có hai nhóm cách: **kết thúc tiến trình** hoặc **thu hồi tài nguyên một cách bắt buộc (preemption)**.', 'There are two groups of methods: **terminating processes** or **forcibly taking resources away (preemption)**.'),
      bi('**Kết thúc toàn bộ** tiến trình bị bế tắc: chắc chắn hết bế tắc ngay, nhưng mất nhiều công việc đã tính.', '**Terminate all** deadlocked processes: the deadlock is surely gone at once, but much completed work is lost.'),
      bi('**Kết thúc lần lượt từng tiến trình** cho đến khi hết bế tắc: mất ít hơn, nhưng sau mỗi lần phải chạy lại thuật toán phát hiện.', '**Terminate one process at a time** until the deadlock is gone: less is lost, but the detection algorithm has to be run again after each one.'),
      bi('**Chọn tiến trình để kết thúc** dựa vào: độ ưu tiên; thời gian đã chạy và thời gian còn lại; số lượng và loại tài nguyên đã dùng; tài nguyên còn cần thêm; số tiến trình phải kết thúc; tiến trình là tương tác hay xử lý theo lô (batch).', '**Choosing which process to terminate** depends on: its priority; how long it has run and how long remains; the number and types of resources used; the resources still needed; how many processes must be terminated; whether it is interactive or batch.'),
      bi('Mục tiêu là chọn tiến trình gây **ít thiệt hại nhất**. Những thứ giống nhau với mọi tiến trình, như kích thước trang hay thuật toán lập lịch đĩa, không giúp gì cho việc chọn.', 'The goal is to pick the process whose loss **costs least**. Things that are the same for every process, such as the page size or the disk scheduling algorithm, do not help the choice.'),
      bi('**Thu hồi tài nguyên** phải giải quyết ba vấn đề: (1) chọn nạn nhân, tức lấy tài nguyên nào của tiến trình nào; (2) khôi phục trạng thái (rollback) để tiến trình bị lấy quay về một trạng thái an toàn rồi chạy lại từ đó; (3) tránh đói tài nguyên.', '**Resource preemption** must settle three issues: (1) selecting a victim, meaning which resource of which process to take; (2) rollback, so that the process that lost a resource returns to a safe state and restarts from there; (3) avoiding starvation.'),
      bi('**Đói tài nguyên (Starvation)** ở đây là một tiến trình luôn bị chọn làm nạn nhân nên không bao giờ xong. Cách tránh: tính cả số lần đã bị thu hồi vào chi phí khi chọn. Khác với bế tắc, các tiến trình khác vẫn chạy bình thường.', '**Starvation** here means one process is always picked as the victim and never finishes. To avoid it, include the number of past rollbacks in the cost when choosing. Unlike deadlock, the other processes keep running normally.'),
    ],
    demo: ['deadlock-detection', 4, bi('Hủy một tiến trình', 'Killing one process')],
    covers: ['dl-x11', 'unv-17'],
  },
];
