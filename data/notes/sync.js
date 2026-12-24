import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Tương tranh (race condition)', 'Race condition'),
    points: [
      bi('**Tình huống tương tranh (Race condition)**: nhiều tiến trình cùng thao tác trên dữ liệu chung và kết quả **phụ thuộc vào thứ tự thực hiện xen kẽ** của chúng. Muốn tránh thì phải **đồng bộ hóa (synchronization)** các tiến trình.', '**Race condition**: several processes work on shared data at the same time and the result **depends on the order in which their steps interleave**. To avoid it, the processes must be **synchronized**.'),
      bi('**Ví dụ vùng đệm**: tiến trình ghi P chờ `while (counter == SIZE);` khi buffer đầy, ghi vào `buf[in]` rồi `counter++`. Tiến trình đọc Q chờ `while (counter == 0);` khi buffer rỗng, đọc `buf[out]` rồi `counter--`. Buffer là vòng tròn: `in = (in + 1) % SIZE`, `out = (out + 1) % SIZE`. `in` và `out` chỉ do một bên sửa, còn `counter` do cả hai cùng sửa nên gây lỗi.', '**Buffer example**: writer P waits with `while (counter == SIZE);` when the buffer is full, writes `buf[in]`, then does `counter++`. Reader Q waits with `while (counter == 0);` when it is empty, reads `buf[out]`, then does `counter--`. The buffer is circular: `in = (in + 1) % SIZE`, `out = (out + 1) % SIZE`. `in` and `out` are each changed by one side only, but `counter` is changed by both, which causes the error.'),
      bi('**Vì sao `counter++` không an toàn**: nó gồm 3 lệnh máy: nạp counter vào thanh ghi, cộng thanh ghi, ghi thanh ghi về counter. `counter--` cũng vậy. CPU có thể chuyển sang tiến trình khác giữa các lệnh đó.', '**Why `counter++` is not safe**: it takes 3 machine instructions: load counter into a register, add to the register, store the register back into counter. `counter--` is the same. The CPU can switch to the other process between these instructions.'),
      bi('**Hậu quả**: counter đang là 5, một lần tăng và một lần giảm phải cho 5. Nếu cả hai cùng nạp giá trị 5 trước khi bên nào ghi lại, kết quả là 4 hoặc 6 tùy bên nào ghi sau; một cập nhật bị mất.', '**Consequence**: counter is 5, and one increment plus one decrement should give 5. If both load the value 5 before either stores its result, the outcome is 4 or 6 depending on who stores last; one update is lost.'),
      bi('Lỗi tương tranh khó phát hiện vì chỉ xuất hiện với một số thứ tự xen kẽ; nếu hai bên tình cờ chạy lần lượt thì kết quả vẫn đúng.', 'Race errors are hard to find because they show up only for some interleavings; if the two sides happen to run one after the other, the result is correct.'),
    ],
    covers: ['sync-x1', 'unv-49'],
  },
  {
    title: bi('Miền găng và cấu trúc của tiến trình', 'Critical section and process structure'),
    points: [
      bi('**Miền găng (Critical section, còn gọi là đoạn mã găng, vùng găng, đoạn mã tới hạn)**: đoạn mã trong đó tiến trình thao tác trên dữ liệu chung, như biến chung hoặc file chung. Khi Pi đang ở trong miền găng của nó thì không Pj nào khác được ở trong miền găng của Pj.', '**Critical section**: the code in which a process works on shared data, such as shared variables or a shared file. While Pi is in its critical section, no other Pj may be in its own.'),
      bi('Mỗi tiến trình có thể có đoạn mã găng khác nhau; điều chung là chúng đụng vào cùng dữ liệu.', 'Each process may have different code in its critical section; what they have in common is that they touch the same data.'),
    ],
    table: {
      headers: [bi('Phần (lặp trong do ... while)', 'Part (inside do ... while)'), bi('Vai trò', 'Role')],
      rows: [
        [bi('Vùng vào (Entry section)', 'Entry section'), bi('Xin phép vào miền găng; có thể phải chờ ở đây', 'Asks permission to enter; the process may have to wait here')],
        [bi('Miền găng (Critical section)', 'Critical section'), bi('Thao tác trên dữ liệu chung', 'Works on the shared data')],
        [bi('Vùng ra (Exit section)', 'Exit section'), bi('Thông báo đã xong để tiến trình khác được vào', 'Announces it is done so that others can enter')],
        [bi('Phần còn lại (Remainder section)', 'Remainder section'), bi('Mã không đụng tới dữ liệu chung', 'Code that does not touch the shared data')],
      ],
    },
    covers: ['sync-q11-2', 'unv-50'],
  },
  {
    title: bi('Ba điều kiện của lời giải miền găng', 'Three requirements for a critical-section solution'),
    points: [
      bi('**Loại trừ lẫn nhau (Mutual exclusion)**: nếu Pi đang trong miền găng thì không Pj nào khác được ở trong miền găng. Đây là điều kiện về số tiến trình bên trong: tối đa 1.', '**Mutual exclusion**: if Pi is in its critical section, no other Pj can be in its own. This is about how many processes are inside: at most 1.'),
      bi('**Tiến triển (Progress)**: khi miền găng đang trống và có tiến trình muốn vào, chỉ những tiến trình **không ở phần còn lại (remainder)** mới được tham gia quyết định ai vào, và việc chọn không được trì hoãn vô hạn. Nói ngắn gọn: tiến trình không muốn vào thì không được cản tiến trình khác.', '**Progress**: when the critical section is empty and some processes want to enter, only processes **not in their remainder section** take part in deciding who enters, and the choice cannot be postponed forever. In short: a process that does not want to enter must not block others.'),
      bi('**Chờ có giới hạn (Bounded waiting)**: sau khi Pi đã xin vào và trước khi được vào, số lần các tiến trình khác được vào miền găng phải **có giới hạn**. Điều kiện này chống đói (starvation).', '**Bounded waiting**: after Pi has asked to enter and before it is allowed in, the number of times other processes enter must be **bounded**. This requirement prevents starvation.'),
      bi('**Dễ nhầm**: chờ có giới hạn không đòi hỏi được cấp CPU ngay, không đòi hỏi vào theo thứ tự ID, và không phải là việc cấm hai tiến trình cùng vào (đó là loại trừ lẫn nhau).', '**Easily confused**: bounded waiting does not require getting the CPU at once, does not require entering in ID order, and is not the ban on two processes being inside together (that is mutual exclusion).'),
      bi('**Tiến triển khác chờ có giới hạn**: tiến triển nói rằng khi trống thì phải có **ai đó** vào được; chờ có giới hạn nói rằng **từng** tiến trình đang chờ rồi sẽ tới lượt.', '**Progress versus bounded waiting**: progress says that when it is empty **someone** must be able to enter; bounded waiting says that **each** waiting process eventually gets its turn.'),
    ],
    covers: ['sync-q11-2', 'sync-q10-1', 'unv-84', 'unv-85'],
  },
  {
    title: bi('Giải pháp chỉ dùng biến turn (luân phiên chặt)', 'Using only the turn variable (strict alternation)'),
    points: [
      bi('**Mã của Pi**: `while (turn != i);` → miền găng → `turn = j;` → phần còn lại. Pi chỉ vào khi `turn` bằng i, và khi ra thì trao lượt cho Pj.', '**Code of Pi**: `while (turn != i);` → critical section → `turn = j;` → remainder. Pi enters only when `turn` equals i, and hands the turn to Pj when it leaves.'),
      bi('**Thỏa loại trừ lẫn nhau**: `turn` chỉ có một giá trị tại một thời điểm nên không thể cả hai cùng vào.', '**Mutual exclusion holds**: `turn` has only one value at a time, so both cannot be inside.'),
      bi('**Thỏa chờ có giới hạn**: Pj vào một lần là phải trao lượt cho Pi, nên Pi chờ tối đa một lần vào của Pj.', '**Bounded waiting holds**: after entering once, Pj has to give the turn to Pi, so Pi waits for at most one entry of Pj.'),
      bi('**Vi phạm tiến triển (Progress)**: nếu `turn = j` mà Pj đang ở phần còn lại và không muốn vào, Pi vẫn bị chặn dù miền găng đang trống. Hai tiến trình buộc phải vào xen kẽ nhau.', '**Progress is violated**: if `turn = j` while Pj is in its remainder section and does not want to enter, Pi is still blocked although the critical section is empty. The two processes are forced to alternate.'),
      bi('**Bài học**: thiếu thông tin tiến trình kia có **muốn** vào hay không. Peterson bổ sung đúng thông tin đó bằng mảng `flag`.', '**Lesson**: what is missing is whether the other process **wants** to enter. Peterson adds exactly that information with the `flag` array.'),
    ],
    covers: ['sync-q10-1'],
  },
  {
    title: bi('Giải pháp Peterson cho 2 tiến trình', 'Peterson solution for 2 processes'),
    points: [
      bi('**Hai biến chung**: `flag[2]` kiểu boolean, `flag[i] = TRUE` nghĩa là Pi **muốn vào** (đã sẵn sàng), không có nghĩa là đang ở trong; `turn` là số nguyên cho biết đang ưu tiên ai khi cả hai cùng muốn vào, khởi tạo 0 hoặc 1 đều được.', '**Two shared variables**: `flag[2]` is boolean, and `flag[i] = TRUE` means Pi **wants to enter** (is ready), not that it is inside; `turn` is an integer that says who has priority when both want to enter, and may start at 0 or 1.'),
      bi('**Loại trừ lẫn nhau**: nếu cả hai cùng muốn vào thì cả hai flag đều TRUE, và `turn` chỉ giữ được một giá trị (của bên ghi sau) nên chỉ một bên qua được vòng while.', '**Mutual exclusion**: if both want to enter, both flags are TRUE, and `turn` keeps only one value (that of the later writer), so only one side passes the while loop.'),
      bi('**Tiến triển**: nếu Pj không muốn vào thì `flag[j]` là FALSE, điều kiện chờ sai ngay và Pi vào được.', '**Progress**: if Pj does not want to enter, `flag[j]` is FALSE, the waiting condition is false at once and Pi enters.'),
      bi('**Chờ có giới hạn**: Pj ra rồi muốn vào lại thì nó phải gán `turn = i`, tức nhường Pi. Vì vậy Pi chờ tối đa một lần vào của Pj.', '**Bounded waiting**: if Pj leaves and wants to enter again, it must set `turn = i`, which yields to Pi. So Pi waits for at most one entry of Pj.'),
      bi('**Thứ tự hai lệnh đầu là quan trọng**: phải đặt `flag[i]` trước rồi mới gán `turn = j`. Đảo lại thì cả hai có thể cùng vào miền găng.', '**The order of the first two lines matters**: set `flag[i]` first, then `turn = j`. If they are swapped, both processes can end up in the critical section.'),
      bi('**Hạn chế của kiểu giải pháp này**: phức tạp khi số tiến trình tăng, khó kiểm soát, và là chờ bận (busy waiting) nên tốn CPU.', '**Limits of this kind of solution**: it gets complicated as the number of processes grows, is hard to control, and uses busy waiting, which wastes CPU time.'),
    ],
    table: {
      headers: [bi('Mã của Pi (j là tiến trình kia)', 'Code of Pi (j is the other process)'), bi('Để làm gì', 'Purpose')],
      rows: [
        ['`flag[i] = TRUE;`', bi('Báo là Pi muốn vào', 'Announces that Pi wants to enter')],
        ['`turn = j;`', bi('Nhường: nếu cả hai cùng muốn thì mời Pj vào trước', 'Yields: if both want to enter, let Pj go first')],
        ['`while (flag[j] && turn == j);`', bi('Chỉ chờ khi Pj muốn vào VÀ đang là lượt của Pj', 'Waits only if Pj wants to enter AND it is the turn of Pj')],
        [bi('miền găng', 'critical section'), bi('Thao tác trên dữ liệu chung', 'Works on shared data')],
        ['`flag[i] = FALSE;`', bi('Báo là Pi đã xong, Pj đang chờ sẽ vào được', 'Announces that Pi is done, so a waiting Pj can enter')],
      ],
    },
    covers: ['sync-q11-3', 'sync-q10-1'],
  },
  {
    title: bi('Hỗ trợ của phần cứng: test_and_set', 'Hardware support: test_and_set'),
    points: [
      bi('**`test_and_set(&lock)`** là lệnh phần cứng **nguyên tố (atomic)**: đọc giá trị cũ của `lock`, gán `lock = true`, rồi trả về giá trị cũ. Ba việc này không thể bị xen vào giữa.', '**`test_and_set(&lock)`** is an **atomic** hardware instruction: it reads the old value of `lock`, sets `lock = true`, and returns the old value. Nothing can interleave between these three actions.'),
      bi('**Dùng làm khóa** (`lock` khởi tạo false): `while (test_and_set(&lock));` → miền găng → `lock = false;`. Trả về false nghĩa là khóa đang mở và ta vừa khóa lại, nên được vào. Trả về true nghĩa là đã có người khóa, nên quay vòng.', '**Used as a lock** (`lock` starts as false): `while (test_and_set(&lock));` → critical section → `lock = false;`. A result of false means the lock was open and we have just closed it, so we enter. A result of true means someone else holds it, so we loop.'),
      bi('**Vì sao phải nguyên tố**: nếu đọc và gán là hai lệnh rời, hai tiến trình có thể cùng đọc thấy false rồi cùng vào.', '**Why it must be atomic**: if the read and the write were separate instructions, two processes could both read false and both enter.'),
      bi('**Bản đơn giản này** thỏa loại trừ lẫn nhau và tiến triển cho bao nhiêu tiến trình cũng được, nhưng **không** bảo đảm chờ có giới hạn, vì ai giành được khóa là ngẫu nhiên.', '**This simple version** satisfies mutual exclusion and progress for any number of processes, but does **not** guarantee bounded waiting, because who wins the lock is a matter of chance.'),
      bi('**Bản có chờ giới hạn** thêm mảng `waiting[n]`: khi ra, Pi duyệt vòng từ i+1 để tìm tiến trình đang chờ kế tiếp và trao quyền vào bằng cách gán `waiting[j] = false`; không ai chờ thì mới gán `lock = false`. Mỗi tiến trình chờ tối đa n−1 lượt.', '**The bounded-waiting version** adds an array `waiting[n]`: on leaving, Pi scans cyclically from i+1 for the next waiting process and hands over entry by setting `waiting[j] = false`; only if nobody waits does it set `lock = false`. Each process waits at most n−1 turns.'),
    ],
    covers: ['sync-x1'],
  },
  {
    title: bi('Semaphore: định nghĩa, wait và signal', 'Semaphore: definition, wait and signal'),
    points: [
      bi('**Semaphore** là một **biến nguyên** mà, ngoài lúc khởi tạo, chỉ truy cập được qua hai thao tác nguyên tố: `wait` (còn gọi là P) và `signal` (còn gọi là V). Các tiến trình có thể dùng chung một semaphore.', '**Semaphore**: an **integer variable** that, apart from initialization, can be accessed only through two atomic operations: `wait` (also called P) and `signal` (also called V). Processes can share a semaphore.'),
      bi('**Nguồn gốc**: do Edsger Dijkstra, người Hà Lan, đưa ra. P là proberen (kiểm tra), V là verhogen (tăng lên).', '**Origin**: introduced by the Dutch computer scientist Edsger Dijkstra. P stands for proberen (to test), V for verhogen (to increase).'),
      bi('**`wait(S)` cổ điển**: `while (S <= 0); S--;` nghĩa là chờ khi S ≤ 0, khi S > 0 thì giảm S đi 1 và đi tiếp. **`signal(S)`**: `S++;` nghĩa là tăng S lên 1, và không bao giờ phải chờ.', '**Classic `wait(S)`**: `while (S <= 0); S--;` means wait while S ≤ 0, and once S > 0, decrease S by 1 and go on. **`signal(S)`**: `S++;` means increase S by 1, and it never waits.'),
      bi('**Vì sao phải nguyên tố (atomic)**: nếu không, hai tiến trình cùng sửa S một lúc và gây race condition ngay trên semaphore, giống hệt trường hợp `counter++` và `counter--`. Ví dụ hai tiến trình cùng thấy S = 1 rồi cùng vào.', '**Why they must be atomic**: otherwise two processes change S at the same time and cause a race condition on the semaphore itself, just like `counter++` and `counter--`. For example, both could see S = 1 and both enter.'),
      bi('**Ví dụ S = 1**: P gọi `wait(S)` thì S thành 0 và P vào. Q gọi `wait(S)` thì thấy S ≤ 0 nên quay vòng kiểm tra S mãi, đến khi P gọi `signal(S)`. Q không tự tăng S, và theo cài đặt cổ điển S không bao giờ âm.', '**Example with S = 1**: P calls `wait(S)`, S becomes 0 and P enters. Q calls `wait(S)`, sees S ≤ 0 and keeps checking S until P calls `signal(S)`. Q does not raise S itself, and in the classic version S never becomes negative.'),
    ],
    covers: ['sync-x1', 'sync-q11-4'],
  },
  {
    title: bi('Dùng semaphore: loại trừ lẫn nhau và ép thứ tự', 'Using semaphores: mutual exclusion and ordering'),
    points: [
      bi('**Bảo vệ miền găng**: dùng `mutex` khởi tạo **1**: `wait(mutex);` → miền găng → `signal(mutex);`. Giá trị 1 nghĩa là chưa ai ở trong, nên đúng một tiến trình qua được `wait`.', '**Protecting a critical section**: use `mutex` initialized to **1**: `wait(mutex);` → critical section → `signal(mutex);`. The value 1 means nobody is inside, so exactly one process gets past `wait`.'),
      bi('**Ép thứ tự O1 trước O2**: dùng `synch` khởi tạo **0**. P1: `O1; signal(synch);`. P2: `wait(synch); O2;`. P2 chạy tới trước cũng phải chờ, vì synch chỉ tăng lên 1 sau khi O1 xong.', '**Forcing O1 before O2**: use `synch` initialized to **0**. P1: `O1; signal(synch);`. P2: `wait(synch); O2;`. Even if P2 gets there first it must wait, because synch becomes 1 only after O1 is done.'),
      bi('**Nếu synch khởi tạo 1** thì P2 qua `wait` được ngay và O2 có thể chạy trước O1. Nếu đảo vai (P1 gọi `wait`, P2 gọi `signal`) thì O1 lại phải chờ O2.', '**If synch started at 1**, P2 would pass `wait` immediately and O2 could run before O1. If the roles were swapped (P1 calls `wait`, P2 calls `signal`), O1 would have to wait for O2.'),
      bi('**Quy tắc nhớ**: khởi tạo 1 để loại trừ lẫn nhau, 0 để chờ một sự kiện, n để đếm n tài nguyên giống nhau. Bên phải đi sau gọi `wait`, bên đi trước gọi `signal`.', '**Rule of thumb**: start at 1 for mutual exclusion, at 0 to wait for an event, at n to count n identical resources. The side that must come later calls `wait`, the side that comes first calls `signal`.'),
    ],
    covers: ['sync-x4', 'unv-48'],
  },
  {
    title: bi('Chờ bận và semaphore có hàng đợi', 'Busy waiting and semaphores with a queue'),
    points: [
      bi('**Chờ bận (Busy waiting)**: tiến trình đang chờ vẫn chạy vòng lặp kiểm tra, nên **vẫn chiếm CPU** mà không làm được việc gì. Semaphore cài đặt kiểu này gọi là **spinlock**. Nó vẫn bảo đảm loại trừ lẫn nhau và dùng được cho nhiều tiến trình; nhược điểm là lãng phí CPU, nặng nhất trên máy 1 CPU, và không bảo đảm chờ có giới hạn. Bù lại nó không phải chuyển ngữ cảnh, nên hợp khi chỉ chờ rất ngắn trên máy nhiều CPU.', '**Busy waiting**: the waiting process keeps running a checking loop, so it **still occupies the CPU** without doing useful work. A semaphore implemented this way is called a **spinlock**. It still guarantees mutual exclusion and works for many processes; its drawbacks are wasted CPU time, worst on a machine with 1 CPU, and no guarantee of bounded waiting. In return it needs no context switch, so it suits very short waits on a multi-CPU machine.'),
      bi('**Khắc phục**: thay vòng lặp bằng `block()` (tạm dừng tiến trình, đưa vào danh sách chờ của semaphore, nhường CPU) và `wakeup(P)` (đưa P từ trạng thái chờ về trạng thái sẵn sàng).', '**The fix**: replace the loop with `block()` (suspend the process, put it in the waiting list of the semaphore, give up the CPU) and `wakeup(P)` (move P from waiting back to ready).'),
      bi('**Cấu trúc dữ liệu**: `value` là giá trị của semaphore, `L` là danh sách tiến trình đang chờ.', '**Data structure**: `value` is the value of the semaphore, `L` is the list of waiting processes.'),
      bi('**Ý nghĩa của value**: ở kiểu này `value` **được phép âm**. Nếu âm, giá trị tuyệt đối là **số tiến trình đang chờ**: value = −3 nghĩa là 3 tiến trình đang chờ, không phải 3 tiến trình đang trong miền găng. Nếu dương, đó là số lần `wait` còn qua được mà không phải chờ.', '**What value means**: in this version `value` **may be negative**. If negative, its absolute value is the **number of waiting processes**: value = −3 means 3 processes are waiting, not that 3 are in the critical section. If positive, it is how many more `wait` calls can pass without waiting.'),
      bi('**Khác bản cổ điển**: bản cổ điển kiểm tra rồi mới giảm nên S không âm; bản có hàng đợi giảm trước rồi mới kiểm tra nên value có thể âm.', '**Difference from the classic version**: the classic one checks first and then decreases, so S is never negative; the queued one decreases first and then checks, so value can be negative.'),
    ],
    table: {
      headers: [bi('Lệnh', 'Statement'), bi('Để làm gì', 'Purpose')],
      rows: [
        ['wait: `S->value--;`', bi('Ghi nhận một lượt xin', 'Records one more request')],
        ['wait: `if (S->value < 0)`', bi('Âm nghĩa là đã hết lượt: thêm mình vào `S->L` rồi `block()`', 'Negative means nothing is left: add itself to `S->L` and call `block()`')],
        ['signal: `S->value++;`', bi('Trả lại một lượt', 'Gives one back')],
        ['signal: `if (S->value <= 0)`', bi('Vẫn ≤ 0 nghĩa là còn người chờ: lấy P ra khỏi `S->L` rồi `wakeup(P)`', 'Still ≤ 0 means someone is waiting: remove P from `S->L` and call `wakeup(P)`')],
      ],
    },
    covers: ['sync-x2', 'sync-x3', 'sync-q11-4'],
  },
  {
    title: bi('Semaphore nhị phân và semaphore đếm', 'Binary and counting semaphores'),
    points: [
      bi('**Semaphore nhị phân (Binary semaphore)**: chỉ nhận giá trị 0 hoặc 1, cài đặt đơn giản hơn, thường dùng để loại trừ lẫn nhau.', '**Binary semaphore**: takes only the values 0 and 1, is simpler to implement, and is usually used for mutual exclusion.'),
      bi('**Semaphore đếm (Counting semaphore)**: nhận giá trị nguyên bất kỳ, dùng để quản lý tài nguyên có nhiều thể hiện; khởi tạo bằng số thể hiện, `wait` để lấy một thể hiện và `signal` để trả lại.', '**Counting semaphore**: takes any integer value and manages a resource with several instances; it starts at the number of instances, `wait` takes one and `signal` gives it back.'),
      bi('Tính nguyên tố của `wait` và `signal` cần cho **cả hai** loại; nó không phải là thứ làm cho semaphore chỉ có giá trị 0 hoặc 1.', 'Atomic `wait` and `signal` are needed for **both** kinds; atomicity is not what limits a semaphore to 0 or 1.'),
    ],
    covers: ['sync-x1', 'unv-19'],
  },
  {
    title: bi('Bài toán vùng đệm có giới hạn (bounded buffer)', 'Bounded-buffer problem'),
    points: [
      bi('**Bài toán**: buffer có n ô; producer (tiến trình ghi) phải chờ khi buffer đầy, consumer (tiến trình đọc) phải chờ khi buffer rỗng, và không hai tiến trình nào được sửa buffer cùng lúc.', '**The problem**: a buffer has n slots; the producer (writer) must wait when it is full, the consumer (reader) must wait when it is empty, and no two processes may change the buffer at the same time.'),
      bi('**Producer**: `wait(empty); wait(mutex);` → thêm phần tử → `signal(mutex); signal(full);`. Lấy một ô trống, khóa buffer, thêm, mở khóa, rồi báo có thêm một ô có dữ liệu.', '**Producer**: `wait(empty); wait(mutex);` → add an item → `signal(mutex); signal(full);`. Take a free slot, lock the buffer, add, unlock, then announce one more filled slot.'),
      bi('**Consumer**: `wait(full); wait(mutex);` → lấy phần tử → `signal(mutex); signal(empty);`. Hoàn toàn đối xứng: chờ `full`, báo `empty`.', '**Consumer**: `wait(full); wait(mutex);` → remove an item → `signal(mutex); signal(empty);`. Fully symmetric: it waits on `full` and signals `empty`.'),
      bi('**Vì sao phải `wait(empty)` trước `wait(mutex)`**: nếu đảo lại và buffer đầy, producer giữ `mutex` rồi ngủ ở `empty`; consumer không lấy được `mutex` nên không thể tạo ô trống. Hai bên bế tắc. Consumer đảo `wait(full)` và `wait(mutex)` cũng bị như vậy khi buffer rỗng.', '**Why `wait(empty)` comes before `wait(mutex)`**: if they are swapped and the buffer is full, the producer holds `mutex` and sleeps on `empty`; the consumer cannot get `mutex`, so it can never free a slot. Both are deadlocked. The consumer has the same problem if it swaps `wait(full)` and `wait(mutex)` while the buffer is empty.'),
      bi('**`mutex` phải khởi tạo 1**: khởi tạo 0 thì cả producer lẫn consumer đều kẹt ở `wait(mutex)`, không ai vào được để gọi `signal(mutex)`.', '**`mutex` must start at 1**: if it starts at 0, both producer and consumer are stuck at `wait(mutex)` and nobody can get in to call `signal(mutex)`.'),
    ],
    table: {
      headers: ['Semaphore', bi('Khởi tạo', 'Initial value'), bi('Ý nghĩa', 'Meaning'), bi('Ai wait', 'Who waits'), bi('Ai signal', 'Who signals')],
      rows: [
        ['`empty`', 'n', bi('Số ô còn trống', 'Number of free slots'), 'Producer', 'Consumer'],
        ['`full`', '0', bi('Số ô đã có dữ liệu', 'Number of filled slots'), 'Consumer', 'Producer'],
        ['`mutex`', '1', bi('Khóa: mỗi lúc một tiến trình sửa buffer', 'Lock: one process changes the buffer at a time'), bi('Cả hai', 'Both'), bi('Cả hai', 'Both')],
      ],
    },
    covers: ['sync-q11-5'],
  },
  {
    title: bi('Bài toán đọc và ghi (readers-writers)', 'Readers-writers problem'),
    points: [
      bi('**Bài toán**: nhiều tiến trình dùng chung một cơ sở dữ liệu. **Reader** chỉ đọc nên nhiều reader được đọc cùng lúc; **writer** vừa đọc vừa ghi nên phải dùng một mình.', '**The problem**: many processes share a database. A **reader** only reads, so many readers may read together; a **writer** reads and writes, so it must have exclusive access.'),
      bi('**Bài toán 1 (ưu tiên reader)**: reader không phải chờ, trừ khi writer đã được phép ghi. **Bài toán 2 (ưu tiên writer)**: khi writer đã sẵn sàng thì nó được ghi sớm nhất có thể, không cho reader mới vào đọc.', '**Problem 1 (readers first)**: a reader does not wait unless a writer has already been allowed to write. **Problem 2 (writers first)**: once a writer is ready it writes as soon as possible, and no new readers are let in.'),
      bi('**Nguy cơ đói (starvation)**: bài toán 1 có thể làm writer chờ mãi nếu reader đến liên tục; bài toán 2 có thể làm reader chờ mãi.', '**Risk of starvation**: in problem 1 a writer may wait forever if readers keep arriving; in problem 2 readers may wait forever.'),
      bi('**Writer (bài toán 1)**: `wait(wrt);` → ghi → `signal(wrt);`. `wrt` bảo đảm khi writer ghi thì không có writer hay reader nào khác.', '**Writer (problem 1)**: `wait(wrt);` → write → `signal(wrt);`. `wrt` makes sure no other writer or reader is active while a writer writes.'),
      bi('**Chỉ reader đầu tiên gọi `wait(wrt)`** (khi rcount = 1), thay mặt cả nhóm để chặn writer; các reader sau vào đọc luôn. **Chỉ reader cuối cùng gọi `signal(wrt)`** (khi rcount = 0) để cho writer vào.', '**Only the first reader calls `wait(wrt)`** (when rcount = 1), blocking writers on behalf of the whole group; later readers go straight in. **Only the last reader calls `signal(wrt)`** (when rcount = 0) to let a writer in.'),
      bi('**Khi writer đang ghi**: reader đầu tiên chờ ở `wrt` trong lúc vẫn giữ `mutex`, nên các reader đến sau chờ ở `mutex`.', '**While a writer is writing**: the first reader waits on `wrt` while still holding `mutex`, so the readers that come later wait on `mutex`.'),
    ],
    table: {
      headers: [bi('Mã của reader', 'Reader code'), bi('Để làm gì', 'Purpose')],
      rows: [
        ['`wait(mutex);`', bi('mutex (khởi tạo 1) bảo vệ biến đếm rcount, không bảo vệ dữ liệu', 'mutex (starts at 1) protects the counter rcount, not the data')],
        ['`rcount++;`', bi('rcount (khởi tạo 0) là biến thường, đếm số reader đang đọc', 'rcount (starts at 0) is an ordinary variable counting active readers')],
        ['`if (rcount == 1) wait(wrt);`', bi('Reader đầu tiên khóa writer (wrt khởi tạo 1)', 'The first reader locks out writers (wrt starts at 1)')],
        ['`signal(mutex);`', bi('Thả mutex trước khi đọc để reader khác vào cùng', 'Releases mutex before reading so other readers can join')],
        [bi('đọc dữ liệu', 'read the data'), bi('Nhiều reader đọc song song', 'Many readers read in parallel')],
        ['`wait(mutex); rcount--;`', bi('Đọc xong thì giảm biến đếm, cần khóa lại', 'Decreases the counter when done, again under the lock')],
        ['`if (rcount == 0) signal(wrt);`', bi('Reader cuối cùng mở cho writer', 'The last reader lets writers in')],
        ['`signal(mutex);`', bi('Thả khóa của rcount', 'Releases the lock on rcount')],
      ],
    },
    covers: ['sync-x6'],
  },
  {
    title: bi('Bữa ăn tối của các triết gia (dining philosophers)', 'Dining-philosophers problem'),
    points: [
      bi('**Bài toán**: 5 triết gia ngồi quanh bàn với 5 chiếc đũa, chỉ suy nghĩ hoặc ăn. Muốn ăn phải có **cả hai** chiếc đũa bên trái và bên phải, mỗi lần chỉ nhấc một chiếc và không được giật đũa từ tay người khác. Ăn xong thì đặt cả hai xuống.', '**The problem**: 5 philosophers sit around a table with 5 chopsticks and only think or eat. To eat, one needs **both** the left and the right chopstick, may pick up only one at a time, and may not take one from the hand of a neighbour. After eating, both are put down.'),
      bi('Đây là ví dụ kinh điển cho lớp bài toán **nhiều tiến trình dùng chung nhiều tài nguyên**.', 'It is the classic example of **many processes sharing many resources**.'),
      bi('**Lời giải trực tiếp**: `semaphore chopstick[5]`, mỗi phần tử khởi tạo 1. Triết gia i: `wait(chopstick[i]); wait(chopstick[(i+1)%5]);` → ăn → `signal` cả hai. Hai người cạnh nhau không bao giờ ăn cùng lúc.', '**Direct solution**: `semaphore chopstick[5]`, each starting at 1. Philosopher i: `wait(chopstick[i]); wait(chopstick[(i+1)%5]);` → eat → `signal` both. Two neighbours never eat at the same time.'),
      bi('**Lỗi**: nếu cả 5 người cùng nhấc chiếc đũa đầu tiên thì ai cũng giữ một chiếc và chờ chiếc thứ hai mãi mãi. Đó là **bế tắc** do chờ vòng.', '**The flaw**: if all 5 pick up their first chopstick at once, each holds one and waits for the second forever. That is a **deadlock** caused by circular wait.'),
      bi('**Cách 1**: cho tối đa **4** triết gia cùng lấy đũa. Có 5 chiếc đũa cho 4 người nên ít nhất một người lấy đủ hai chiếc.', '**Fix 1**: let at most **4** philosophers pick up chopsticks at once. With 5 chopsticks for 4 people, at least one of them gets two.'),
      bi('**Cách 2**: chỉ cho lấy đũa khi **cả hai** chiếc đều đang trên bàn, và việc lấy phải nằm trong miền găng. Không ai giữ một chiếc mà chờ chiếc kia, tức là phá điều kiện giữ và chờ.', '**Fix 2**: allow picking up only when **both** chopsticks are on the table, and do it inside a critical section. Nobody holds one while waiting for the other, which breaks hold and wait.'),
      bi('**Cách 3 (bất đối xứng)**: người số lẻ lấy đũa trái trước rồi phải, người số chẵn lấy đũa phải trước rồi trái. Có những cặp cạnh nhau tranh cùng một chiếc đầu tiên, nên không thể có cảnh cả 5 người đều giữ một chiếc và vòng chờ bị phá.', '**Fix 3 (asymmetric)**: odd-numbered philosophers take the left chopstick first and then the right, even-numbered ones the right first and then the left. Some neighbours then compete for the same first chopstick, so it can never happen that all 5 hold one, and the circular wait is broken.'),
      bi('Không bế tắc **chưa có nghĩa** là không đói: một triết gia vẫn có thể chờ mãi nếu hai người bên cạnh thay nhau ăn.', 'Free of deadlock does **not** mean free of starvation: a philosopher may still wait forever if the two neighbours keep taking turns eating.'),
    ],
    covers: ['sync-07'],
  },
  {
    title: bi('Lỗi thường gặp khi dùng semaphore', 'Common errors with semaphores'),
    points: [
      bi('Semaphore tiện lợi nhưng dùng sai sẽ gây bế tắc hoặc lỗi do trình tự thực hiện. Nguyên nhân là lỗi lập trình hoặc người lập trình không hợp tác.', 'Semaphores are convenient, but using them wrongly causes deadlock or timing errors. The cause is a programming mistake or an uncooperative programmer.'),
      bi('**Khó phát hiện** vì lỗi chỉ xảy ra với một số thứ tự thực hiện nhất định, không phải lần chạy nào cũng gặp.', '**Hard to detect**, because the error appears only for certain execution orders and not in every run.'),
      bi('**Phân biệt hai lỗi viết nhầm**: đảo `signal` và `wait` thì **quá nhiều** tiến trình vào được, vì `signal` không bao giờ chặn; viết hai lần `wait` thì **không ai** đi tiếp được, vì `wait` thứ hai không có ai `signal`.', '**Telling the two slips apart**: swapping `signal` and `wait` lets **too many** processes in, because `signal` never blocks; writing `wait` twice lets **nobody** continue, because nobody signals for the second `wait`.'),
    ],
    table: {
      headers: [bi('Mã sai', 'Wrong code'), bi('Hậu quả', 'Consequence')],
      rows: [
        [bi('`signal(mutex);` miền găng `wait(mutex);`', '`signal(mutex);` critical section `wait(mutex);`'), bi('Vi phạm loại trừ lẫn nhau', 'Violates mutual exclusion')],
        [bi('`wait(mutex);` miền găng `wait(mutex);`', '`wait(mutex);` critical section `wait(mutex);`'), bi('Bế tắc', 'Deadlock')],
        [bi('Quên `wait(mutex)`', 'Forgetting `wait(mutex)`'), bi('Vi phạm loại trừ lẫn nhau', 'Violates mutual exclusion')],
        [bi('Quên `signal(mutex)`', 'Forgetting `signal(mutex)`'), bi('Bế tắc: các tiến trình sau chờ mãi', 'Deadlock: later processes wait forever')],
        [bi('Quên cả hai', 'Forgetting both'), bi('Vi phạm loại trừ lẫn nhau', 'Violates mutual exclusion')],
        [bi('P1: `wait(S); wait(Q);` còn P2: `wait(Q); wait(S);`', 'P1: `wait(S); wait(Q);` while P2: `wait(Q); wait(S);`'), bi('Có thể bế tắc: P1 giữ S chờ Q, P2 giữ Q chờ S', 'Possible deadlock: P1 holds S and waits for Q, P2 holds Q and waits for S')],
      ],
    },
    covers: ['sync-x5'],
  },
  {
    title: bi('Monitor', 'Monitor'),
    points: [
      bi('**Monitor** là một cấu trúc (construct) trong **ngôn ngữ bậc cao** để đồng bộ hóa, ra đời nhằm khắc phục việc dễ dùng sai semaphore. Per Brinch Hansen đưa ra khái niệm này năm 1972, dùng lần đầu trong ngôn ngữ Concurrent Pascal.', '**Monitor**: a construct in a **high-level language** for synchronization, created because semaphores are so easy to misuse. Per Brinch Hansen introduced the idea in 1972, and it was first used in the language Concurrent Pascal.'),
      bi('**Thành phần**: các biến chung, tập thủ tục (procedure) thao tác trên biến đó, một khóa loại trừ lẫn nhau, và một số giả định bất biến để tránh tương tranh. Kiểu monitor (monitor type) còn có mã khởi tạo (initialization code).', '**Parts**: the shared variables, a set of procedures that work on them, a mutual-exclusion lock, and some invariants that prevent races. A monitor type also has initialization code.'),
      bi('**Giống kiểu dữ liệu trừu tượng**: dữ liệu là private, thủ tục là public. Từ bên ngoài chỉ có thể thay đổi biến chung bằng cách gọi thủ tục của monitor.', '**Like an abstract data type**: the data is private and the procedures are public. From outside, the shared variables can be changed only by calling the procedures of the monitor.'),
      bi('**Loại trừ lẫn nhau có sẵn**: mỗi lúc **chỉ một tiến trình hoạt động trong monitor**; tiến trình khác gọi thủ tục thì xếp hàng ở hàng đợi vào (entry queue), không bị kết thúc. Người lập trình không phải tự viết `wait` và `signal` để khóa.', '**Built-in mutual exclusion**: **only one process is active inside the monitor at a time**; others that call a procedure line up in the entry queue and are not terminated. The programmer does not have to write `wait` and `signal` for locking.'),
      bi('Dữ liệu trong monitor là dữ liệu **chung**, không phải mỗi tiến trình có một bản sao riêng.', 'The data in a monitor is **shared**; processes do not get private copies.'),
      bi('**Chưa đủ mạnh**: chỉ loại trừ lẫn nhau thì không diễn tả được việc chờ một điều kiện, như chờ buffer có dữ liệu. Vì vậy cần thêm biến kiểu `condition` để tự xây dựng cách đồng bộ riêng (tailor-made).', '**Not enough on its own**: mutual exclusion alone cannot express waiting for a condition, such as waiting until the buffer has data. That is why variables of type `condition` are added to build custom (tailor-made) synchronization.'),
    ],
    covers: ['sync-x7'],
  },
  {
    title: bi('Biến điều kiện (condition) trong monitor', 'Condition variables in a monitor'),
    points: [
      bi('**Khai báo** `condition x, y;`. Biến condition chỉ có hai thao tác là `x.wait()` và `x.signal()`, và mỗi biến có một hàng đợi riêng; nó không có giá trị đếm.', '**Declaration** `condition x, y;`. A condition variable has only two operations, `x.wait()` and `x.signal()`, and each one has its own queue; it holds no count.'),
      bi('**`x.wait()`**: tiến trình gọi nó bị treo vào hàng đợi của x và nhường monitor cho tiến trình khác vào.', '**`x.wait()`**: the calling process is suspended in the queue of x and gives up the monitor so another process can enter.'),
      bi('**`x.signal()`**: đánh thức **đúng một** tiến trình đang chờ trên x. Nếu **không có ai chờ thì không có tác dụng gì**: không báo lỗi, không cộng dồn cho lần `wait` sau, không đánh thức tiến trình khác.', '**`x.signal()`**: wakes up **exactly one** process waiting on x. If **nobody is waiting it has no effect**: no error, nothing saved for a later `wait`, and no other process is woken.'),
      bi('**Khi P gọi `x.signal()` và Q được đánh thức**, hai tiến trình không thể cùng hoạt động trong monitor nên phải có một bên chờ.', '**When P calls `x.signal()` and Q wakes up**, the two cannot both be active in the monitor, so one of them must wait.'),
      bi('**Signal-and-wait**: P (bên gọi signal) chờ đến khi Q rời monitor hoặc Q chờ một điều kiện khác. **Signal-and-continue**: Q (bên được đánh thức) chờ đến khi P rời monitor hoặc P chờ một điều kiện khác.', '**Signal-and-wait**: P (the signaller) waits until Q leaves the monitor or waits on another condition. **Signal-and-continue**: Q (the one woken) waits until P leaves the monitor or waits on another condition.'),
    ],
    table: {
      headers: [bi('Khía cạnh', 'Aspect'), 'Semaphore', bi('Biến condition', 'Condition variable')],
      rows: [
        ['wait', bi('Chỉ chờ khi hết lượt', 'Waits only if nothing is left'), bi('Luôn bị treo', 'Always suspends')],
        ['signal', bi('Luôn tăng giá trị, được nhớ lại', 'Always increases the value, so it is remembered'), bi('Không ai chờ thì mất, không được nhớ', 'Lost if nobody waits, not remembered')],
        [bi('Nơi dùng', 'Where used'), bi('Bất kỳ đâu', 'Anywhere'), bi('Chỉ trong monitor', 'Only inside a monitor')],
      ],
    },
    covers: ['sync-08', 'unv-83'],
  },
  {
    title: bi('Triết gia ăn tối bằng monitor', 'Dining philosophers with a monitor'),
    points: [
      bi('**Ý tưởng**: chỉ được cầm đũa khi cả hai người bên cạnh đều không ăn, nên không ai giữ một chiếc rồi chờ chiếc kia. Mỗi triết gia gọi `dp.pickup(i)` → ăn → `dp.putdown(i)`.', '**Idea**: a philosopher takes chopsticks only when neither neighbour is eating, so nobody holds one while waiting for the other. Each philosopher calls `dp.pickup(i)` → eat → `dp.putdown(i)`.'),
      bi('**Vì sao cần cả hungry lẫn eating**: hungry nghĩa là muốn ăn nhưng có thể chưa được; `test` chỉ cho người đang hungry chuyển sang eating, nên không ép người đang suy nghĩ phải ăn.', '**Why both hungry and eating are needed**: hungry means wanting to eat but perhaps not allowed yet; `test` moves only a hungry philosopher to eating, so a thinking one is never made to eat.'),
      bi('**`self[i].signal()` trong `test`**: khi gọi từ `pickup` thì chưa ai chờ nên không có tác dụng gì; khi gọi từ `putdown` của người bên cạnh thì nó đánh thức triết gia i.', '**`self[i].signal()` inside `test`**: when called from `pickup`, nobody is waiting, so it has no effect; when called from the `putdown` of a neighbour, it wakes philosopher i.'),
      bi('**Kết quả**: hai người cạnh nhau không ăn cùng lúc và **không có bế tắc**, nhưng một triết gia vẫn có thể bị đói (starvation).', '**Result**: neighbours never eat together and there is **no deadlock**, but a philosopher can still starve.'),
    ],
    table: {
      headers: [bi('Mã', 'Code'), bi('Để làm gì', 'Purpose')],
      rows: [
        ['`enum {thinking, hungry, eating} state[5];`', bi('Trạng thái từng triết gia; khởi tạo đều là thinking', 'State of each philosopher; all start as thinking')],
        ['`condition self[5];`', bi('Chỗ để triết gia i ngủ khi đói mà chưa đủ đũa', 'Where philosopher i sleeps when hungry without both chopsticks')],
        ['`pickup(i)`: `state[i] = hungry; test(i);`', bi('Báo muốn ăn rồi thử xem ăn được ngay không', 'Announces hunger and tries to eat at once')],
        ['`pickup(i)`: `if (state[i] != eating) self[i].wait();`', bi('Chưa ăn được thì ngủ, nhả monitor', 'If not possible, sleeps and gives up the monitor')],
        ['`test(i)`', bi('Nếu i đang hungry và hai người `(i+4)%5`, `(i+1)%5` không ăn thì đặt eating và `self[i].signal()`', 'If i is hungry and neighbours `(i+4)%5`, `(i+1)%5` are not eating, sets eating and calls `self[i].signal()`')],
        ['`putdown(i)`: `state[i] = thinking;`', bi('Ăn xong, trả đũa', 'Finished eating, returns the chopsticks')],
        ['`putdown(i)`: `test((i+4)%5); test((i+1)%5);`', bi('Xem hai người bên cạnh giờ ăn được chưa để đánh thức', 'Checks whether each neighbour can now eat and wakes them')],
      ],
    },
    covers: ['sync-07', 'sync-08', 'unv-47'],
  },
  {
    title: bi('Các cơ chế bậc cao khác', 'Other high-level mechanisms'),
    points: [
      bi('**Miền găng có điều kiện (Critical region)**: cấu trúc ngôn ngữ `region v when (B) do S`. Biến chung v chỉ truy cập được bên trong region; S chỉ chạy khi điều kiện B đúng và không tiến trình nào khác đang ở trong region của v. Trình biên dịch lo phần khóa nên ít sai hơn semaphore.', '**Conditional critical region**: the language construct `region v when (B) do S`. The shared variable v can be accessed only inside a region; S runs only when condition B is true and no other process is in a region of v. The compiler handles the locking, so it is less error-prone than semaphores.'),
      bi('**Monitor trong Java**: phương thức khai báo `synchronized` thì mỗi lúc chỉ một luồng được chạy trong các phương thức `synchronized` của cùng một đối tượng. `wait()` và `notify()` tương tự `wait` và `signal` của biến condition.', '**Monitors in Java**: with methods declared `synchronized`, only one thread at a time runs in the `synchronized` methods of the same object. `wait()` and `notify()` are similar to `wait` and `signal` of a condition variable.'),
      bi('**Cài đặt monitor bằng semaphore**: dùng một semaphore `mutex` khởi tạo 1, gọi `wait(mutex)` khi vào và `signal(mutex)` khi ra; mỗi biến condition có thêm một semaphore khởi tạo 0 để ngủ và một biến đếm số người đang chờ, nhờ đó signal khi không ai chờ thì bỏ qua. Với signal-and-wait còn cần semaphore `next` khởi tạo 0 cho bên gọi signal ngủ: khi ra, nếu có ai đang ngủ ở `next` thì `signal(next)`, không có thì mới `signal(mutex)`.', '**Implementing a monitor with semaphores**: use one semaphore `mutex` starting at 1, with `wait(mutex)` on entry and `signal(mutex)` on exit; each condition variable adds a semaphore starting at 0 to sleep on and a count of waiters, so that a signal with nobody waiting is ignored. Signal-and-wait also needs a semaphore `next` starting at 0 for the signaller to sleep on: on exit, if someone sleeps on `next` call `signal(next)`, otherwise `signal(mutex)`.'),
    ],
    covers: ['sync-x7'],
  },
];
