import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Tiến trình hợp tác và IPC', 'Cooperating processes and IPC'),
    points: [
      bi('**Tiến trình độc lập (independent)** không ảnh hưởng và không bị ảnh hưởng bởi tiến trình khác. **Tiến trình hợp tác (cooperating)** thì có, kể cả qua dữ liệu dùng chung.', 'An **independent process** neither affects nor is affected by other processes. A **cooperating process** does or is, including through shared data.'),
      bi('**Bốn lý do hợp tác**: chia sẻ thông tin; tăng tốc tính toán (chia việc cho nhiều tiến trình chạy trên nhiều lõi); tính mô-đun (tách hệ thống thành các phần); tính tiện lợi (làm nhiều việc cùng lúc).', '**Four reasons to cooperate**: information sharing; computation speedup (split the work among processes on several cores); modularity (divide the system into parts); convenience (do several things at once).'),
      bi('**Hợp tác không làm được**: tránh lập lịch CPU hay tăng dung lượng RAM. Tiến trình hợp tác vẫn được lập lịch như mọi tiến trình khác.', '**What cooperation does not do**: it does not avoid CPU scheduling or add RAM. Cooperating processes are scheduled like any others.'),
      bi('**Giao tiếp liên tiến trình (interprocess communication, IPC)** là cơ chế để các tiến trình hợp tác trao đổi dữ liệu và phối hợp với nhau. Có hai mô hình: bộ nhớ chia sẻ (shared memory) và truyền thông điệp (message passing).', '**Interprocess communication (IPC)** is the mechanism by which cooperating processes exchange data and coordinate. There are two models: shared memory and message passing.'),
    ],
    covers: ['ipc-x1', 'ipc-q5-2'],
  },
  {
    title: bi('IPC dùng để làm gì và ở đâu', 'What IPC is used for and where'),
    points: [
      bi('**Công dụng của IPC**: truyền dữ liệu, đồng bộ hóa, và xử lý vùng găng (critical section, đoạn mã truy cập dữ liệu dùng chung mà mỗi lúc chỉ một tiến trình được vào).', '**Uses of IPC**: data communication, synchronization, and handling the critical section (code that accesses shared data and that only one process may be in at a time).'),
      bi('**IPC không dùng để quản lý bộ nhớ**: cấp phát, thu hồi và theo dõi bộ nhớ là việc của phần quản lý bộ nhớ trong hệ điều hành, dù bộ nhớ chia sẻ có chữ "bộ nhớ" trong tên.', '**IPC is not used for memory management**: allocating, freeing and tracking memory is the job of the memory management part of the OS, even though shared memory has "memory" in its name.'),
      bi('**IPC không giới hạn trong một máy**: các tiến trình trên những máy khác nhau giao tiếp qua mạng bằng socket hoặc RPC.', '**IPC is not limited to one computer**: processes on different machines communicate over a network with sockets or RPC.'),
      bi('**Hệ điều hành đơn chương trình** có thể không cần IPC cục bộ, vì mỗi lúc chỉ có một chương trình trong bộ nhớ.', 'A **uniprogramming operating system** may not need local IPC, because only one program is in memory at a time.'),
      bi('**Cơ chế IPC khác nhau giữa các hệ điều hành**. Ví dụ Linux có hàng đợi thông điệp (message queue), semaphore, bộ nhớ chia sẻ; ngoài ra còn pipe và socket.', '**IPC mechanisms differ between operating systems**. For example, Linux has message queues, semaphores and shared memory, as well as pipes and sockets.'),
    ],
    covers: ['ipc-q5-1', 'ipc-q5-2'],
  },
  {
    title: bi('Bộ nhớ chia sẻ và truyền thông điệp: so sánh', 'Shared memory versus message passing'),
    points: [
      bi('**Vì sao bộ nhớ chia sẻ thường nhanh hơn**: chỉ cần lời gọi hệ thống lúc tạo vùng chung, sau đó đọc ghi trực tiếp như bộ nhớ thường. Truyền thông điệp phải vào nhân ở mỗi lần gửi và nhận.', '**Why shared memory is usually faster**: system calls are needed only to set up the shared region, after which it is read and written like ordinary memory. Message passing enters the kernel on every send and receive.'),
      bi('**Vì sao bộ nhớ chia sẻ khó dùng hơn**: hai tiến trình có thể ghi cùng một chỗ cùng lúc, nên lập trình viên phải tự đồng bộ. Truyền thông điệp không có biến chung nên không có xung đột này.', '**Why shared memory is harder to use**: two processes can write the same place at the same time, so the programmer must synchronize them. Message passing has no shared variables, so this conflict does not arise.'),
      bi('**Chọn mô hình nào** là do người thiết kế, lập trình ứng dụng quyết định: dữ liệu lớn trên cùng máy hợp với bộ nhớ chia sẻ; dữ liệu nhỏ hoặc các máy khác nhau hợp với truyền thông điệp.', '**Which model to use** is decided by the designer or programmer of the application: large data on the same machine suits shared memory; small data or different machines suit message passing.'),
    ],
    table: {
      headers: [bi('Tiêu chí', 'Criterion'), bi('Bộ nhớ chia sẻ', 'Shared memory'), bi('Truyền thông điệp', 'Message passing')],
      rows: [
        [bi('Trao đổi qua', 'Exchange through'), bi('Vùng nhớ chung của hai tiến trình', 'A memory region common to both processes'), bi('Hàng đợi thông điệp trong nhân', 'A message queue in the kernel')],
        [bi('Ai điều khiển', 'Controlled by'), bi('Tiến trình người dùng', 'The user processes'), bi('Hệ điều hành', 'The operating system')],
        [bi('Lời gọi hệ thống', 'System calls'), bi('Chỉ khi thiết lập', 'Only at setup'), bi('Mỗi lần gửi, nhận', 'On every send and receive')],
        [bi('Tốc độ', 'Speed'), bi('Nhanh hơn, nhất là với dữ liệu lớn', 'Faster, especially for large data'), bi('Chậm hơn, hợp dữ liệu nhỏ', 'Slower, good for small data')],
        [bi('Đồng bộ', 'Synchronization'), bi('Lập trình viên tự lo', 'Left to the programmer'), bi('Có sẵn trong send/receive', 'Built into send/receive')],
        [bi('Khác máy', 'Across machines'), bi('Khó', 'Hard'), bi('Dễ, hợp hệ phân tán', 'Easy, suits distributed systems')],
      ],
    },
    demo: ['ipc', 2, bi('Bộ nhớ chia sẻ', 'Shared memory')],
    covers: ['ipc-03'],
  },
  {
    title: bi('Bài toán nhà sản xuất - người tiêu thụ', 'Producer-consumer problem'),
    points: [
      bi('**Bài toán producer-consumer** là mô hình mẫu cho tiến trình hợp tác: producer tạo ra dữ liệu, consumer dùng dữ liệu đó, hai bên trao đổi qua một bộ đệm (buffer).', 'The **producer-consumer problem** is the standard model of cooperating processes: the producer makes data, the consumer uses it, and they exchange it through a buffer.'),
      bi('**Bộ đệm không giới hạn (unbounded buffer)**: không bao giờ đầy, nên producer không bao giờ phải chờ; chỉ consumer chờ khi bộ đệm rỗng.', '**Unbounded buffer**: it never fills up, so the producer never waits; only the consumer waits, when the buffer is empty.'),
      bi('**Bộ đệm có giới hạn (bounded buffer)**: kích thước cố định, nên producer chờ khi đầy và consumer chờ khi rỗng.', '**Bounded buffer**: the size is fixed, so the producer waits when it is full and the consumer waits when it is empty.'),
      bi('**Consumer phải chờ khi rỗng trong cả hai biến thể**; điểm khác nhau chỉ là producer có phải chờ hay không.', '**The consumer waits on an empty buffer in both variants**; the only difference is whether the producer ever waits.'),
    ],
    covers: ['ipc-x2'],
  },
  {
    title: bi('Bộ đệm vòng trong bộ nhớ chia sẻ', 'Circular buffer in shared memory'),
    points: [
      bi('**Bộ nhớ chia sẻ** là một vùng nhớ dùng chung giữa các tiến trình muốn giao tiếp, do các tiến trình người dùng điều khiển chứ không phải hệ điều hành. Vấn đề chính là đồng bộ các tiến trình khi truy cập vùng này.', '**Shared memory** is a memory region common to the processes that want to communicate, controlled by the user processes and not by the operating system. The main issue is synchronizing the processes when they access it.'),
      bi('**Dữ liệu chung**: mảng `buffer[BUFFER_SIZE]` và hai chỉ số khởi tạo bằng 0. `in` là ô trống kế tiếp để producer ghi, `out` là ô đầy đầu tiên để consumer đọc.', '**Shared data**: the array `buffer[BUFFER_SIZE]` and two indices that start at 0. `in` is the next free slot for the producer to write, `out` is the first full slot for the consumer to read.'),
      bi('**Rỗng** khi `in == out`. **Đầy** khi `(in + 1) % BUFFER_SIZE == out`. Phép `%` làm chỉ số quay vòng về đầu mảng.', '**Empty** when `in == out`. **Full** when `(in + 1) % BUFFER_SIZE == out`. The `%` makes the index wrap around to the start of the array.'),
      bi('**Producer**: chờ trong khi đầy, ghi vào `buffer[in]`, rồi `in = (in + 1) % BUFFER_SIZE`. **Consumer**: chờ trong khi rỗng, đọc `buffer[out]`, rồi `out = (out + 1) % BUFFER_SIZE`.', '**Producer**: wait while full, write `buffer[in]`, then `in = (in + 1) % BUFFER_SIZE`. **Consumer**: wait while empty, read `buffer[out]`, then `out = (out + 1) % BUFFER_SIZE`.'),
      bi('**Cách này đúng nhưng chỉ chứa được `BUFFER_SIZE - 1` phần tử** (kích thước 10 thì được 9): phải bỏ trống một ô, vì nếu dùng hết thì lúc đầy cũng có `in == out`, không phân biệt được với lúc rỗng.', '**This is correct but holds only `BUFFER_SIZE - 1` items** (9 when the size is 10): one slot must stay empty, because if all were used then a full buffer would also have `in == out` and could not be told apart from an empty one.'),
      bi('**Vòng `while` chờ mà không làm gì** gọi là chờ bận (busy waiting): tiến trình vẫn chiếm CPU trong lúc chờ.', '**The `while` loop that waits and does nothing** is called busy waiting: the process keeps using the CPU while it waits.'),
    ],
    demo: ['classic-problems', 2, bi('Bộ đệm có giới hạn', 'The bounded buffer')],
    covers: ['ipc-x3', 'ipc-x2'],
  },
  {
    title: bi('Biến đếm counter và tình trạng tranh chấp', 'The counter variable and the race condition'),
    points: [
      bi('**Dùng hết bộ đệm bằng biến `counter`**: khởi tạo bằng 0, producer tăng sau khi thêm, consumer giảm sau khi lấy. Khi đó đầy là `counter == BUFFER_SIZE`, rỗng là `counter == 0`, không cần bỏ trống ô nào.', '**Using the whole buffer with a `counter` variable**: it starts at 0, the producer increments it after adding, the consumer decrements it after removing. Full is then `counter == BUFFER_SIZE` and empty is `counter == 0`, so no slot has to stay empty.'),
      bi('**`counter++` không phải một bước**: máy thực hiện ba lệnh là nạp `counter` vào thanh ghi, tăng thanh ghi, ghi lại vào `counter`. `counter--` cũng vậy với một thanh ghi khác.', '**`counter++` is not one step**: the machine runs three instructions: load `counter` into a register, increment the register, store it back into `counter`. `counter--` does the same with another register.'),
      bi('**Tình trạng tranh chấp (race condition)**: nhiều tiến trình cùng truy cập, thay đổi dữ liệu chung và kết quả phụ thuộc vào thứ tự các lệnh đan xen nhau.', '**Race condition**: several processes access and change shared data concurrently, and the result depends on the order in which their instructions interleave.'),
      bi('**Ví dụ**: `counter` đang là 5, producer và consumer cùng nạp giá trị 5; một bên tính ra 6, một bên tính ra 4, bên ghi sau đè lên bên ghi trước. Kết quả là 4 hoặc 6, trong khi đúng phải là 5.', '**Example**: `counter` is 5 and both producer and consumer load the value 5; one computes 6, the other computes 4, and the later store overwrites the earlier one. The result is 4 or 6, while the correct value is 5.'),
      bi('**Cách tránh**: cập nhật `counter` phải là thao tác không thể bị chen ngang, tức mỗi lúc chỉ một tiến trình được vào đoạn mã đó (loại trừ lẫn nhau, mutual exclusion). Đây là nhiệm vụ của đồng bộ hóa.', '**How to avoid it**: the update of `counter` must not be interrupted midway, so only one process may be in that code at a time (mutual exclusion). This is the job of synchronization.'),
    ],
    demo: ['race-conditions', 2, bi('counter++ là ba bước', 'counter++ is three steps')],
    covers: ['ipc-x3', 'ipc-03'],
  },
  {
    title: bi('Truyền thông điệp và liên kết giao tiếp', 'Message passing and the communication link'),
    points: [
      bi('**Truyền thông điệp (message passing)** cho các tiến trình giao tiếp và đồng bộ mà không dùng biến chung. Cơ chế có hai thao tác: `send(message)` và `receive(message)`. Thông điệp có kích thước cố định hoặc thay đổi.', '**Message passing** lets processes communicate and synchronize without shared variables. It has two operations: `send(message)` and `receive(message)`. Messages have a fixed or variable size.'),
      bi('**Muốn giao tiếp, P và Q cần** thiết lập một liên kết giao tiếp (communication link), rồi trao đổi bằng send/receive.', '**To communicate, P and Q must** establish a communication link, then exchange messages with send/receive.'),
      bi('**Câu hỏi khi cài đặt liên kết**: thiết lập thế nào; gắn với hơn hai tiến trình được không; mỗi cặp có mấy liên kết; dung lượng bao nhiêu; kích thước thông điệp cố định hay thay đổi; một chiều hay hai chiều.', '**Questions when implementing a link**: how it is established; whether it can join more than two processes; how many links a pair can have; its capacity; fixed or variable message size; one-way or two-way.'),
      bi('**Hai chiều có hai kiểu**: bán song công (half-duplex) truyền được cả hai chiều nhưng mỗi lúc một chiều; song công toàn phần (full-duplex) truyền hai chiều cùng lúc.', '**Two-way comes in two kinds**: half-duplex carries data both ways but only one way at a time; full-duplex carries both ways at once.'),
      bi('**Mức vật lý** của liên kết: bộ nhớ chia sẻ, bus phần cứng hoặc mạng. **Mức logic**: trực tiếp hay gián tiếp; đồng bộ hay bất đồng bộ; đệm tự động hay đệm tường minh.', 'The **physical level** of a link: shared memory, hardware bus or network. The **logical level**: direct or indirect; synchronous or asynchronous; automatic or explicit buffering.'),
      bi('**Producer-consumer bằng thông điệp rất đơn giản**: producer lặp `send(next_produced)`, consumer lặp `receive(next_consumed)`; không cần bộ đệm chung hay biến đếm vì việc chờ nằm sẵn trong send/receive.', '**Producer-consumer with messages is very simple**: the producer loops on `send(next_produced)` and the consumer loops on `receive(next_consumed)`; no shared buffer or counter is needed because the waiting is built into send/receive.'),
    ],
    demo: ['ipc', 3, bi('Truyền thông điệp', 'Message passing')],
    covers: ['ipc-03'],
  },
  {
    title: bi('Giao tiếp trực tiếp và gián tiếp', 'Direct and indirect communication'),
    points: [
      bi('**Trực tiếp (direct)**: các tiến trình phải ghi rõ tên nhau, `send(P, message)` gửi tới P và `receive(Q, message)` nhận từ Q.', '**Direct**: processes must name each other explicitly, `send(P, message)` sends to P and `receive(Q, message)` receives from Q.'),
      bi('**Gián tiếp (indirect)**: thông điệp được gửi tới và lấy từ một hộp thư (mailbox, còn gọi là cổng, port) dùng chung, `send(A, message)` và `receive(A, message)` với A là mailbox. Không ghi tên tiến trình nhận.', '**Indirect**: messages are sent to and taken from a shared mailbox (also called a port), `send(A, message)` and `receive(A, message)` where A is the mailbox. The receiving process is not named.'),
      bi('**Mailbox** có định danh (ID) duy nhất. Ba việc với mailbox: tạo mới, gửi và nhận qua nó, xóa nó.', 'A **mailbox** has a unique ID. Three operations on it: create a new one, send and receive through it, delete it.'),
      bi('**Vấn đề khi chia sẻ mailbox**: P1 gửi vào A, cả P2 và P3 đều nhận từ A, vậy ai nhận được thông điệp?', '**The mailbox sharing problem**: P1 sends to A while both P2 and P3 receive from A, so who gets the message?'),
      bi('**Ba cách giải quyết**: mỗi liên kết chỉ gắn với tối đa hai tiến trình; mỗi lúc chỉ một tiến trình được receive; hoặc để hệ thống chọn một bên nhận bất kỳ rồi báo cho bên gửi biết ai đã nhận.', '**Three solutions**: a link joins at most two processes; only one process at a time may execute a receive; or the system picks any receiver and tells the sender who received it.'),
    ],
    table: {
      headers: [bi('Đặc tính liên kết', 'Property of the link'), bi('Trực tiếp', 'Direct'), bi('Gián tiếp', 'Indirect')],
      rows: [
        [bi('Thiết lập', 'Established'), bi('Tự động', 'Automatically'), bi('Khi có chung mailbox', 'When a mailbox is shared')],
        [bi('Số tiến trình mỗi liên kết', 'Processes per link'), bi('Đúng một cặp', 'Exactly one pair'), bi('Có thể nhiều', 'Can be many')],
        [bi('Số liên kết mỗi cặp', 'Links per pair'), bi('Đúng một', 'Exactly one'), bi('Có thể nhiều', 'Can be several')],
        [bi('Chiều', 'Direction'), bi('Có thể một chiều, thường hai chiều', 'May be one-way, usually two-way'), bi('Một chiều hoặc hai chiều', 'One-way or two-way')],
      ],
    },
    figure: 'mailbox',
    covers: ['ipc-x4'],
  },
  {
    title: bi('Đồng bộ: blocking và non-blocking', 'Synchronization: blocking and non-blocking'),
    points: [
      bi('**Blocking là đồng bộ (synchronous)**, **non-blocking là bất đồng bộ (asynchronous)**. Hai kiểu này áp dụng riêng cho send và cho receive, nên có nhiều cách kết hợp.', '**Blocking is synchronous**, **non-blocking is asynchronous**. The choice is made separately for send and for receive, so several combinations are possible.'),
      bi('**Gặp nhau (rendezvous)** xảy ra khi cả send và receive đều blocking: bên đến trước phải chờ bên kia, rồi thông điệp được trao tận tay.', 'A **rendezvous** happens when both send and receive are blocking: whichever side arrives first waits for the other, then the message is handed over.'),
      bi('**Đừng nhầm bên bị chặn**: blocking send chặn bên gửi, blocking receive chặn bên nhận. Nhận được thông điệp rỗng (null) là đặc điểm của non-blocking receive.', '**Do not mix up who is blocked**: a blocking send blocks the sender, a blocking receive blocks the receiver. Getting a null message is a feature of the non-blocking receive.'),
    ],
    table: {
      headers: [bi('Thao tác', 'Operation'), bi('Blocking (đồng bộ)', 'Blocking (synchronous)'), bi('Non-blocking (bất đồng bộ)', 'Non-blocking (asynchronous)')],
      rows: [
        ['Send', bi('Bên gửi bị chặn tới khi thông điệp được nhận', 'The sender is blocked until the message is received'), bi('Bên gửi gửi xong là chạy tiếp ngay', 'The sender sends and continues at once')],
        ['Receive', bi('Bên nhận bị chặn tới khi có thông điệp', 'The receiver is blocked until a message is available'), bi('Bên nhận lấy ngay một thông điệp hợp lệ hoặc thông điệp rỗng (null)', 'The receiver gets at once a valid message or a null message')],
      ],
    },
    covers: ['ipc-x5'],
  },
  {
    title: bi('Cơ chế đệm của liên kết', 'Buffering on the link'),
    points: [
      bi('**Đệm (buffering)**: thông điệp đang trao đổi nằm trong một hàng đợi gắn với liên kết. Dung lượng hàng đợi quyết định bên gửi có phải chờ hay không.', '**Buffering**: messages in transit sit in a queue attached to the link. The capacity of the queue decides whether the sender has to wait.'),
      bi('**Dung lượng bằng 0 nghĩa là không có bộ đệm**: không có chỗ để tạm thông điệp, nên bên gửi luôn phải chờ bên nhận lấy trực tiếp (rendezvous).', '**Zero capacity means no buffer**: there is nowhere to keep the message, so the sender must always wait for the receiver to take it directly (rendezvous).'),
      bi('**Chỉ kiểu hữu hạn mới có chuyện "chờ khi đầy"**; kiểu bằng 0 luôn chờ, kiểu vô hạn không bao giờ chờ.', '**Only the bounded kind has "wait when full"**; zero capacity always waits, unbounded capacity never waits.'),
    ],
    table: {
      headers: [bi('Dung lượng', 'Capacity'), bi('Hàng đợi chứa', 'Queue holds'), bi('Bên gửi', 'Sender')],
      rows: [
        [bi('Bằng 0 (zero capacity)', 'Zero'), bi('Không thông điệp nào', 'No messages'), bi('Luôn phải chờ bên nhận', 'Always waits for the receiver')],
        [bi('Hữu hạn (bounded capacity)', 'Bounded'), bi('Tối đa n thông điệp', 'At most n messages'), bi('Chờ khi hàng đợi đầy', 'Waits when the queue is full')],
        [bi('Vô hạn (unbounded capacity)', 'Unbounded'), bi('Không giới hạn', 'No limit'), bi('Không bao giờ chờ', 'Never waits')],
      ],
    },
    covers: ['ipc-x6'],
  },
  {
    title: bi('Ống dẫn (pipe)', 'Pipes'),
    points: [
      bi('**Pipe** là đường ống cho hai tiến trình giao tiếp. Bốn câu hỏi khi cài đặt: một chiều hay hai chiều; nếu hai chiều thì half-duplex hay full-duplex; có cần quan hệ như cha-con không; dùng qua mạng được không (pipe thường và FIFO của Unix chỉ dùng trong một máy, named pipe của Windows dùng được giữa các máy).', 'A **pipe** is a conduit that lets two processes communicate. Four questions when implementing one: one-way or two-way; if two-way, half-duplex or full-duplex; is a relationship such as parent-child required; can it be used over a network (ordinary pipes and Unix FIFOs work within one machine only, Windows named pipes work between machines).'),
      bi('**Pipe thường (ordinary pipe)** không truy cập được từ bên ngoài tiến trình tạo ra nó: cha tạo pipe rồi dùng để nói chuyện với con. Trên Windows nó tên là pipe ẩn danh (anonymous pipe).', 'An **ordinary pipe** cannot be accessed from outside the process that created it: a parent creates it and uses it to talk to its child. On Windows it is called an anonymous pipe.'),
      bi('**Pipe thường theo kiểu producer-consumer**: producer ghi vào đầu ghi (write end), consumer đọc ở đầu đọc (read end), nên chỉ một chiều. Muốn hai chiều thì phải dùng hai pipe.', '**An ordinary pipe works producer-consumer style**: the producer writes at the write end and the consumer reads at the read end, so it is one-way. Two-way communication needs two pipes.'),
      bi('**Dùng pipe thường trong Unix**: gọi `pipe(fd)` trước rồi mới `fork()`, để con thừa kế pipe. `fd[0]` là đầu đọc, `fd[1]` là đầu ghi; mỗi bên đóng đầu mình không dùng rồi `write()` hoặc `read()`.', '**Using an ordinary pipe in Unix**: call `pipe(fd)` first and `fork()` afterwards, so that the child inherits the pipe. `fd[0]` is the read end and `fd[1]` is the write end; each side closes the end it does not use, then calls `write()` or `read()`.'),
      bi('**Pipe có tên (named pipe)** mạnh hơn: hai chiều, không cần quan hệ cha-con, nhiều tiến trình dùng chung được một pipe. Có trên cả Unix và Windows; trên Unix còn gọi là FIFO.', 'A **named pipe** is more powerful: two-way, no parent-child relationship needed, and several processes can use the same pipe. It exists on both Unix and Windows; on Unix it is also called a FIFO.'),
      bi('**Trên dòng lệnh Unix**, ký tự `|` tạo pipe giữa hai lệnh: `ls | less` đưa đầu ra của `ls` (producer) làm đầu vào của `less` (consumer).', '**On the Unix command line** the character `|` builds a pipe between two commands: `ls | less` sends the output of `ls` (producer) to the input of `less` (consumer).'),
    ],
    table: {
      headers: [bi('Tiêu chí', 'Criterion'), bi('Pipe thường', 'Ordinary pipe'), bi('Pipe có tên', 'Named pipe')],
      rows: [
        [bi('Chiều', 'Direction'), bi('Một chiều', 'One-way'), bi('Hai chiều', 'Two-way')],
        [bi('Kiểu hai chiều', 'Two-way mode'), bi('Không có', 'None'), bi('Half-duplex trên Unix/Linux, full-duplex trên Windows', 'Half-duplex on Unix/Linux, full-duplex on Windows')],
        [bi('Quan hệ cha-con', 'Parent-child relationship'), bi('Bắt buộc', 'Required'), bi('Không cần', 'Not required')],
        [bi('Số tiến trình', 'Number of processes'), bi('Thường là cha và con', 'Usually parent and child'), bi('Nhiều tiến trình dùng chung', 'Many can share it')],
        [bi('Tên trên Windows', 'Name on Windows'), 'Anonymous pipe', 'Named pipe'],
      ],
    },
    demo: ['ipc', 4, 'Pipe'],
    covers: ['ipc-x7'],
  },
  {
    title: bi('Socket', 'Sockets'),
    points: [
      bi('**Socket** là một điểm cuối (endpoint) của giao tiếp, xác định bằng địa chỉ IP cộng số hiệu cổng (port). Ví dụ 161.25.19.8:1625 là cổng 1625 trên máy 161.25.19.8. Không dùng PID, tên máy, tên người dùng hay tên tệp để xác định socket.', 'A **socket** is an endpoint of communication, identified by an IP address plus a port number. For example 161.25.19.8:1625 is port 1625 on host 161.25.19.8. A socket is not identified by a PID, a computer name, a user name or a file name.'),
      bi('**Cổng (port)** là con số trong gói tin để phân biệt các dịch vụ mạng trên cùng một máy: địa chỉ IP chọn máy, cổng chọn dịch vụ.', 'A **port** is a number in the packet that distinguishes the network services on one host: the IP address selects the machine, the port selects the service.'),
      bi('**Giao tiếp luôn diễn ra giữa một cặp socket**, mỗi bên một socket. Ví dụ máy khách 146.86.5.20:1625 nối tới máy chủ web 161.25.19.8:80.', '**Communication always takes place between a pair of sockets**, one on each side. For example the client 146.86.5.20:1625 connects to the web server 161.25.19.8:80.'),
      bi('**Cổng dưới 1024 là cổng chuẩn (well-known port)**, dành cho các dịch vụ phổ biến, ví dụ web dùng cổng 80.', '**Ports below 1024 are well-known ports**, reserved for standard services, for example port 80 for the web.'),
      bi('**127.0.0.1 (loopback)** là địa chỉ IP đặc biệt chỉ chính máy mà tiến trình đang chạy, nhờ đó máy khách và máy chủ trên cùng một máy vẫn dùng được socket.', '**127.0.0.1 (loopback)** is a special IP address that refers to the machine the process is running on, so a client and a server on the same machine can still use sockets.'),
      bi('**Ba loại socket trong Java**: hướng kết nối (connection-oriented, TCP); không kết nối (connectionless, UDP); và lớp `MulticastSocket`, gửi dữ liệu tới nhiều bên nhận.', '**Three kinds of sockets in Java**: connection-oriented (TCP); connectionless (UDP); and the `MulticastSocket` class, which sends data to several recipients.'),
      bi('**Máy chủ TCP trong Java**: tạo `ServerSocket` trên một cổng, gọi `accept()` để chờ kết nối, `accept()` trả về một `Socket` để nói chuyện với máy khách, gửi xong thì đóng rồi quay lại chờ. Máy khách tạo `Socket` với địa chỉ IP và cổng của máy chủ.', '**A TCP server in Java**: create a `ServerSocket` on a port, call `accept()` to wait for a connection, `accept()` returns a `Socket` for talking to the client, then close it and go back to waiting. The client creates a `Socket` with the IP address and port of the server.'),
    ],
    demo: ['ipc', 5, bi('Socket', 'Sockets')],
    covers: ['ipc-x8', 'ipc-q5-1'],
  },
  {
    title: bi('Gọi thủ tục từ xa (RPC)', 'Remote procedure calls (RPC)'),
    points: [
      bi('**RPC (remote procedure call)** trừu tượng hóa lời gọi thủ tục giữa các tiến trình trên những máy nối mạng: chương trình gọi thủ tục ở máy khác giống như gọi thủ tục cục bộ. RPC cũng dùng cổng để phân biệt dịch vụ.', '**RPC (remote procedure call)** abstracts procedure calls between processes on networked systems: a program calls a procedure on another machine as if it were local. RPC also uses ports to distinguish services.'),
      bi('**Stub phía client** đại diện (proxy) cho thủ tục thật trên server: nó xác định vị trí server và đóng gói tham số (marshal) để gửi đi. Nó không tự thực hiện thủ tục.', 'The **client-side stub** is a proxy for the real procedure on the server: it locates the server and marshals (packs) the parameters to send. It does not execute the procedure itself.'),
      bi('**Stub phía server** nhận thông điệp, giải đóng gói tham số (unmarshal) rồi thực hiện thủ tục trên server; kết quả được gửi trả theo cách tương tự.', 'The **server-side stub** receives the message, unmarshals (unpacks) the parameters and performs the procedure on the server; the result is sent back in the same way.'),
      bi('**Trên Windows**, mã stub được biên dịch từ đặc tả viết bằng MIDL (Microsoft Interface Definition Language).', '**On Windows** the stub code is compiled from a specification written in MIDL (Microsoft Interface Definition Language).'),
      bi('**XDR (External Data Representation)** là định dạng dữ liệu trung gian, giúp các máy có kiến trúc khác nhau hiểu nhau: máy big-endian lưu byte cao trước, máy little-endian lưu byte thấp trước.', '**XDR (External Data Representation)** is a machine-independent data format that lets different architectures understand each other: big-endian machines store the most significant byte first, little-endian machines the least significant byte first.'),
      bi('**RPC dễ lỗi hơn gọi cục bộ** vì mạng có thể làm mất hoặc lặp thông điệp. Do đó hệ điều hành có thể bảo đảm thông điệp được xử lý đúng một lần (exactly once) thay vì chỉ tối đa một lần (at most once).', '**RPC fails more often than a local call** because the network can lose or duplicate messages. So the OS can guarantee that a message is acted on exactly once, rather than only at most once.'),
      bi('**Đúng một lần khác tối đa một lần**: tối đa một lần chỉ bảo đảm không làm lặp, thông điệp vẫn có thể mất; đúng một lần còn bảo đảm nó chắc chắn được thực hiện, nhờ server báo nhận (ACK) và client gửi lại khi chưa có ACK.', '**Exactly once versus at most once**: at most once only guarantees no repetition, the message can still be lost; exactly once also guarantees that it is carried out, because the server acknowledges (ACK) and the client resends until it gets the ACK.'),
      bi('**Matchmaker (dịch vụ rendezvous)** của hệ điều hành giúp client tìm server. Trình tự: client hỏi matchmaker cổng của thủ tục X → matchmaker trả về cổng P → client gửi lời gọi tới cổng P → tiến trình nền (daemon) đang nghe ở P xử lý rồi gửi kết quả → nhân phía client trả kết quả cho người dùng.', 'The **matchmaker (rendezvous service)** of the OS helps the client find the server. Sequence: the client asks the matchmaker for the port of procedure X → the matchmaker replies with port P → the client sends the call to port P → the daemon listening on P processes it and sends the output → the client kernel passes the result to the user.'),
    ],
    figure: 'rpc',
    covers: ['ipc-x9', 'ipc-q5-1'],
  },
];
