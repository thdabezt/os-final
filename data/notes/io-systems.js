import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Phần cứng vào/ra: port, bus, controller', 'I/O hardware: port, bus, controller'),
    points: [
      bi('**Cổng (Port)**: điểm nối giữa thiết bị và máy tính, ví dụ cổng nối tiếp (serial port).', '**Port**: the connection point between a device and the computer, for example a serial port.'),
      bi('**Bus**: tập đường dây dùng chung cho nhiều thiết bị, kèm giao thức quy định cách gửi thông điệp trên đó.', '**Bus**: a set of wires shared by several devices, together with a protocol that says how messages are sent on it.'),
      bi('**Bộ điều khiển (Controller)**: mạch điện tử vận hành một cổng, một bus hoặc một thiết bị. CPU không điều khiển thiết bị trực tiếp mà ra lệnh cho controller qua các thanh ghi của nó.', '**Controller**: the electronics that operate a port, a bus or a device. The CPU does not drive the device directly; it gives commands to the controller through the registers of the controller.'),
      bi('**Cấu trúc bus của PC**: bus PCI nối CPU, cache và bộ nhớ (qua bridge/memory controller) với các thiết bị nhanh như bộ điều khiển đồ họa, đĩa IDE, SCSI. Thiết bị chậm như bàn phím, cổng nối tiếp, cổng song song nằm trên bus mở rộng (expansion bus). Các đĩa SCSI nối vào bus SCSI riêng.', '**Bus structure of a PC**: the PCI bus connects the CPU, cache and memory (through the bridge/memory controller) to fast devices such as the graphics, IDE disk and SCSI controllers. Slow devices such as the keyboard, serial port and parallel port sit on the expansion bus. SCSI disks are attached to their own SCSI bus.'),
      bi('**Thanh ghi của controller** thường gồm: trạng thái (status), điều khiển (control), dữ liệu vào (data-in) và dữ liệu ra (data-out).', '**Controller registers** are usually: status, control, data-in and data-out.'),
    ],
    demo: ['inside-the-computer', 2, bi('Bus nối các bộ phận', 'The bus joins the parts')],
    covers: ['io-x5', 'unv-77'],
  },
  {
    title: bi('Hai cách CPU truy cập thiết bị', 'Two ways the CPU accesses a device'),
    points: [
      bi('Mỗi thiết bị có **địa chỉ vào/ra** riêng để CPU chỉ định đúng thiết bị; trên PC, bộ điều khiển DMA, bộ điều khiển ngắt, timer, bộ điều khiển đĩa, đồ họa, cổng nối tiếp, cổng song song đều có một dải địa chỉ cố định.', 'Each device has its own **I/O addresses** so the CPU can name the right one; on a PC the DMA controller, interrupt controller, timer, disk controller, graphics controller, serial ports and parallel port each have a fixed address range.'),
      bi('**Vì sao ánh xạ bộ nhớ tiện**: lệnh đọc ghi bộ nhớ thông thường dùng được luôn cho thiết bị, và ghi lượng lớn dữ liệu, như vùng nhớ màn hình, nhanh hơn gửi từng lệnh vào/ra.', '**Why memory mapping is convenient**: ordinary memory instructions work on the device as well, and writing much data, such as screen memory, is faster than issuing separate I/O instructions.'),
      bi('**Dễ nhầm**: vào/ra ánh xạ bộ nhớ chỉ nói về **cách đánh địa chỉ** thanh ghi của thiết bị. Việc thiết bị tự chép dữ liệu vào RAM mà CPU không phải chép từng byte là DMA.', '**Easily confused**: memory-mapped I/O is only about **how device registers are addressed**. A device moving data into RAM without the CPU copying each byte is DMA.'),
    ],
    table: {
      headers: [bi('Cách', 'Way'), bi('Nội dung', 'Meaning')],
      rows: [
        [bi('Lệnh vào/ra trực tiếp (Direct I/O instructions)', 'Direct I/O instructions'), bi('CPU có lệnh vào/ra riêng, kèm địa chỉ cổng', 'The CPU has special I/O instructions that carry a port address')],
        [bi('Vào/ra ánh xạ bộ nhớ (Memory-mapped I/O)', 'Memory-mapped I/O'), bi('Thanh ghi thiết bị nằm trong không gian địa chỉ bộ nhớ, đọc ghi như một ô nhớ', 'Device registers lie in the memory address space and are read and written like memory cells')],
      ],
    },
    demo: ['talking-to-devices', 2, bi('Cổng vào/ra và ánh xạ bộ nhớ', 'I/O ports and memory mapping')],
    covers: ['io-x5'],
  },
  {
    title: bi('Polling và ngắt (interrupt)', 'Polling and interrupts'),
    points: [
      bi('**Thăm dò (Polling)**: CPU liên tục đọc bit trạng thái của thiết bị xem đã xong chưa. Đây là chờ bận (busy waiting): đơn giản, hợp khi thiết bị rất nhanh, nhưng lãng phí CPU khi thiết bị chậm.', '**Polling**: the CPU keeps reading the status bit of the device to see whether it is done. This is busy waiting: simple and fine for very fast devices, but a waste of CPU time for slow ones.'),
      bi('**Ngắt (Interrupt)**: thiết bị tự báo bằng cách kích hoạt **đường yêu cầu ngắt** của CPU khi cần phục vụ. CPU được làm việc khác trong lúc chờ. **Bộ xử lý ngắt (Interrupt handler)** là hàm nhận và xử lý ngắt đó.', '**Interrupt**: the device itself raises the **interrupt-request line** of the CPU when it needs service. The CPU can do other work meanwhile. The **interrupt handler** is the routine that receives and handles the interrupt.'),
      bi('**Vector ngắt (Interrupt vector)**: bảng chứa địa chỉ các hàm xử lý ngắt, lấy số hiệu ngắt làm chỉ số. Nó giúp CPU **tìm đúng hàm xử lý** mà không phải hỏi từng thiết bị; nó không chứa dữ liệu của thiết bị, không đếm ngắt và không chặn ngắt.', '**Interrupt vector**: a table of addresses of interrupt handlers, indexed by the interrupt number. It lets the CPU **find the right handler** without asking every device; it does not hold device data, count interrupts or block them.'),
      bi('**Ngắt che được (Maskable)**: CPU có thể bỏ qua hoặc xử lý trễ, ví dụ khi đang chạy đoạn mã quan trọng của nhân; ngắt của thiết bị thuộc loại này. **Ngắt không che được (Nonmaskable)**: luôn phải xử lý ngay, dành cho lỗi nghiêm trọng như lỗi bộ nhớ không khôi phục được.', '**Maskable interrupt**: the CPU may ignore or delay it, for example while running critical kernel code; device interrupts are of this kind. **Nonmaskable interrupt**: must always be handled, reserved for serious errors such as unrecoverable memory errors.'),
      bi('**Độ ưu tiên ngắt**: các ngắt được xử lý theo mức ưu tiên, ngắt ưu tiên cao có thể chen vào khi đang xử lý ngắt ưu tiên thấp.', '**Interrupt priority**: interrupts are handled by priority level, and a high-priority one can preempt the handling of a low-priority one.'),
      bi('**Cơ chế ngắt còn dùng cho ngoại lệ (exception)** như chia cho 0, lỗi trang (page fault), truy cập bộ nhớ không hợp lệ. Trên bộ xử lý Intel, vector 0 đến 31 dành cho lỗi và ngoại lệ (0 là chia cho 0, 14 là lỗi trang), còn 32 đến 255 là ngắt che được, dùng cho thiết bị.', '**The same mechanism serves exceptions** such as divide by 0, page faults and invalid memory accesses. On Intel processors, vectors 0 to 31 are for errors and exceptions (0 is divide error, 14 is page fault), while 32 to 255 are maskable interrupts used for devices.'),
    ],
    demo: ['talking-to-devices', 3, 'Polling'],
    covers: ['io-x1', 'io-01', 'io-03'],
  },
  {
    title: bi('Chu kỳ vào/ra dùng ngắt', 'The interrupt-driven I/O cycle'),
    points: [
      bi('CPU kiểm tra đường yêu cầu ngắt **sau mỗi lệnh**, nên không cần vòng lặp chờ thiết bị.', 'The CPU checks the interrupt-request line **after each instruction**, so no loop waiting for the device is needed.'),
      bi('Trước khi chạy hàm xử lý, trạng thái của công việc đang dở được lưu lại, nhờ đó có thể tiếp tục đúng chỗ sau khi xử lý xong.', 'Before the handler runs, the state of the current work is saved, so that it can continue exactly where it stopped.'),
      bi('**Nhược điểm**: nếu mỗi byte gây một ngắt thì truyền khối dữ liệu lớn sẽ có quá nhiều ngắt. Đó là lý do cần DMA.', '**Drawback**: if every byte causes an interrupt, a large transfer produces far too many of them. That is why DMA is needed.'),
    ],
    table: {
      headers: [bi('Bước', 'Step'), bi('Ai làm', 'Who'), bi('Việc xảy ra', 'What happens')],
      rows: [
        ['1', 'Device driver', bi('Khởi động vào/ra', 'Initiates the I/O')],
        ['2', bi('Bộ điều khiển thiết bị', 'Device controller'), bi('Nhận lệnh và bắt đầu thực hiện, CPU làm việc khác', 'Receives the command and starts, the CPU does other work')],
        ['3', bi('Bộ điều khiển thiết bị', 'Device controller'), bi('Dữ liệu vào đã sẵn sàng, đã ghi xong hoặc có lỗi: phát tín hiệu ngắt', 'Input ready, output complete, or error: raises the interrupt signal')],
        ['4', 'CPU', bi('Nhận ngắt, chuyển điều khiển cho hàm xử lý ngắt', 'Receives the interrupt, transfers control to the handler')],
        ['5', 'Interrupt handler', bi('Xử lý dữ liệu rồi kết thúc ngắt', 'Processes the data and returns from the interrupt')],
        ['6', 'CPU', bi('Tiếp tục công việc bị ngắt', 'Resumes the interrupted task')],
      ],
    },
    demo: ['interrupts', 5, bi('Lưu, xử lý, tiếp tục', 'Save, handle, resume')],
    covers: ['io-x1'],
  },
  {
    title: bi('Truy cập bộ nhớ trực tiếp (DMA)', 'Direct memory access (DMA)'),
    points: [
      bi('**DMA (Direct Memory Access)**: bộ điều khiển DMA chuyển dữ liệu **thẳng giữa thiết bị và RAM** mà CPU không phải chép từng byte. CPU chỉ ra lệnh lúc đầu và nhận **một ngắt khi xong cả khối**.', '**DMA (Direct Memory Access)**: the DMA controller moves data **directly between the device and RAM** without the CPU copying each byte. The CPU only gives the command at the start and gets **one interrupt when the whole block is done**.'),
      bi('**Mục đích**: tránh vào/ra do chương trình điều khiển từng byte (programmed I/O) khi dữ liệu lớn, ví dụ đọc đĩa cứng.', '**Purpose**: avoid programmed I/O, where the program moves every byte, when there is much data, for example disk reads.'),
      bi('**Vẫn cần**: RAM (là nơi nhận dữ liệu), driver (để ra lệnh), bộ điều khiển thiết bị, và ngắt (để báo xong). DMA chỉ giảm số ngắt, không loại bỏ chúng.', '**Still needed**: RAM (where the data goes), the driver (to give the command), the device controller, and interrupts (to report completion). DMA reduces the number of interrupts, it does not remove them.'),
      bi('**Đòi hỏi phần cứng**: phải có bộ điều khiển DMA. Khi DMA dùng bus bộ nhớ, CPU tạm thời không dùng được bus (cycle stealing), nhưng tổng thể vẫn nhanh hơn.', '**Hardware requirement**: a DMA controller. While DMA uses the memory bus the CPU cannot use it for a moment (cycle stealing), but overall the system is still faster.'),
    ],
    table: {
      headers: [bi('Bước', 'Step'), bi('Đọc đĩa bằng DMA', 'Disk read with DMA')],
      rows: [
        ['1', bi('Driver được yêu cầu đọc dữ liệu đĩa vào vùng đệm tại địa chỉ X', 'The driver is told to transfer disk data to the buffer at address X')],
        ['2', bi('Driver ra lệnh cho bộ điều khiển đĩa chuyển C byte vào vùng đệm X', 'The driver tells the disk controller to transfer C bytes to buffer X')],
        ['3', bi('Bộ điều khiển đĩa khởi động truyền DMA', 'The disk controller initiates the DMA transfer')],
        ['4', bi('Bộ điều khiển đĩa gửi từng byte cho bộ điều khiển DMA', 'The disk controller sends each byte to the DMA controller')],
        ['5', bi('Bộ điều khiển DMA ghi byte vào vùng đệm, tăng địa chỉ và giảm C cho đến khi C = 0', 'The DMA controller writes bytes to the buffer, increasing the address and decreasing C until C = 0')],
        ['6', bi('C = 0: DMA ngắt CPU để báo đã truyền xong', 'C = 0: DMA interrupts the CPU to signal completion')],
      ],
    },
    demo: ['talking-to-devices', 5, 'DMA'],
    covers: ['io-01', 'unv-76'],
  },
  {
    title: bi('Giao diện vào/ra với ứng dụng và driver', 'Application I/O interface and drivers'),
    points: [
      bi('**Ý tưởng**: các lời gọi hệ thống về vào/ra gom hành vi của thiết bị vào vài **lớp chung (class)**, nên ứng dụng dùng cùng một kiểu lệnh cho nhiều thiết bị khác nhau.', '**Idea**: the I/O system calls group device behaviour into a few **general classes**, so applications use the same kind of calls for many different devices.'),
      bi('**Trình điều khiển thiết bị (Device driver)**: tầng phần mềm **che đi sự khác biệt giữa các bộ điều khiển** và đưa ra một giao diện thống nhất cho phần còn lại của nhân. Có thiết bị mới thì chỉ cần thêm driver, không phải sửa nhân.', '**Device driver**: the software layer that **hides the differences between device controllers** and offers a uniform interface to the rest of the kernel. A new device needs only a new driver, not a change to the kernel.'),
      bi('Driver **không** chọn tiến trình được cấp CPU (việc của bộ lập lịch), không cấp frame bộ nhớ, và không làm cho các thiết bị nhanh bằng nhau.', 'A driver does **not** choose which process gets the CPU (that is the scheduler), does not allocate memory frames, and does not make devices equally fast.'),
      bi('**Các tầng từ trên xuống**: nhân → hệ vào/ra của nhân (kernel I/O subsystem) → các driver (phần mềm) → các bộ điều khiển thiết bị (phần cứng) → thiết bị. Mỗi loại thiết bị (SCSI, bàn phím, chuột, bus PCI, đĩa mềm, ATAPI) có cặp driver và controller riêng.', '**Layers from top to bottom**: kernel → kernel I/O subsystem → device drivers (software) → device controllers (hardware) → devices. Each kind of device (SCSI, keyboard, mouse, PCI bus, floppy, ATAPI) has its own driver and controller pair.'),
    ],
    demo: ['io-subsystem', 2, bi('Trình điều khiển thiết bị', 'Device drivers')],
    covers: ['io-x2'],
  },
  {
    title: bi('Phân loại thiết bị vào/ra', 'Characteristics of I/O devices'),
    points: [
      bi('**Tuần tự (Sequential) và ngẫu nhiên (Random access)**: thiết bị tuần tự truyền theo thứ tự cố định do nó quy định; thiết bị ngẫu nhiên cho nhảy tới vị trí bất kỳ.', '**Sequential and random access**: a sequential device transfers in a fixed order it determines; a random-access device lets you jump to any position.'),
      bi('**Đồng bộ (Synchronous) và không đồng bộ (Asynchronous)** ở đây nói về thiết bị: đồng bộ có thời gian đáp ứng dự đoán được, không đồng bộ thì bất thường.', '**Synchronous and asynchronous** here describe the device: a synchronous one has predictable response times, an asynchronous one has irregular ones.'),
      bi('**Dùng chung (Sharable) và dành riêng (Dedicated)**: thiết bị dùng chung phục vụ được nhiều tiến trình xen kẽ nhau, thiết bị dành riêng thì không.', '**Sharable and dedicated**: a sharable device can serve several processes interleaved, a dedicated one cannot.'),
    ],
    table: {
      headers: [bi('Tiêu chí', 'Aspect'), bi('Các loại', 'Variation'), bi('Ví dụ', 'Example')],
      rows: [
        [bi('Đơn vị truyền', 'Data-transfer mode'), bi('Ký tự / khối', 'Character / block'), bi('Terminal / đĩa', 'Terminal / disk')],
        [bi('Cách truy cập', 'Access method'), bi('Tuần tự / ngẫu nhiên', 'Sequential / random'), 'Modem / CD-ROM'],
        [bi('Lịch truyền', 'Transfer schedule'), bi('Đồng bộ / không đồng bộ', 'Synchronous / asynchronous'), bi('Băng từ / bàn phím', 'Tape / keyboard')],
        [bi('Chia sẻ', 'Sharing'), bi('Dành riêng / dùng chung', 'Dedicated / sharable'), bi('Băng từ / bàn phím', 'Tape / keyboard')],
        [bi('Tốc độ', 'Device speed'), bi('Độ trễ, thời gian tìm, tốc độ truyền, độ trễ giữa các thao tác', 'Latency, seek time, transfer rate, delay between operations'), bi('Khác nhau rất nhiều', 'Varies widely')],
        [bi('Chiều vào/ra', 'I/O direction'), bi('Chỉ đọc / chỉ ghi / đọc và ghi', 'Read only / write only / read-write'), bi('CD-ROM / bộ điều khiển đồ họa / đĩa', 'CD-ROM / graphics controller / disk')],
      ],
    },
    covers: ['io-02', 'unv-33'],
  },
  {
    title: bi('Thiết bị khối, ký tự và mạng', 'Block, character and network devices'),
    points: [
      bi('**Dòng ký tự có tuần tự không có nghĩa là nhanh hơn**: thiết bị ký tự thường chậm. Thiết bị khối mới hỗ trợ truy cập ngẫu nhiên, còn thiết bị ký tự thì không.', '**A character stream is not faster**: character devices are usually slow. It is block devices that support random access, not character devices.'),
      bi('**Ba cách dùng thiết bị khối**: **raw I/O** (truy cập thẳng thiết bị như một dãy khối, bỏ qua hệ thống tệp), qua **hệ thống tệp**, hoặc qua **tệp ánh xạ bộ nhớ (memory-mapped file)** để đọc ghi file như truy cập mảng trong bộ nhớ.', '**Three ways to use a block device**: **raw I/O** (access the device directly as a sequence of blocks, bypassing the file system), through the **file system**, or through a **memory-mapped file**, reading and writing the file like an array in memory.'),
      bi('**Làm việc theo dòng** với thiết bị ký tự: thư viện đặt bên trên `get` và `put` cho phép đọc cả dòng và sửa dòng trước khi gửi.', '**Working by line** on a character device: a library on top of `get` and `put` allows reading a whole line and editing it before it is sent.'),
      bi('**Thiết bị mạng**: có thể coi là khối hoặc ký tự, nhưng cách dùng khác đủ nhiều nên Unix và Windows có giao diện riêng là **socket**. Socket **tách giao thức mạng khỏi thao tác mạng**.', '**Network devices**: they can be seen as block or character devices, but they are used differently enough that Unix and Windows give them their own interface, the **socket**. Sockets **separate the network protocol from the network operation**.'),
      bi('**`select`** cho biết socket nào đang có dữ liệu chờ đọc hoặc còn chỗ để gửi, nhờ đó không phải thăm dò từng socket. Ngoài socket còn nhiều cách tiếp cận khác: pipe, FIFO, stream, queue, mailbox.', '**`select`** tells which sockets have data waiting or room to send, so there is no need to poll each socket. Besides sockets there are many other approaches: pipes, FIFOs, streams, queues, mailboxes.'),
    ],
    table: {
      headers: [bi('Khía cạnh', 'Aspect'), bi('Thiết bị khối (Block)', 'Block device'), bi('Thiết bị ký tự (Character)', 'Character device')],
      rows: [
        [bi('Đơn vị', 'Unit'), bi('Cả khối', 'A whole block'), bi('Từng byte, thành dòng tuần tự', 'One byte at a time, as a sequential stream')],
        [bi('Lệnh', 'Commands'), '`read`, `write`, `seek`', '`get`, `put`'],
        [bi('Truy cập ngẫu nhiên', 'Random access'), bi('Có, nhờ `seek`', 'Yes, with `seek`'), bi('Không', 'No')],
        [bi('Ví dụ', 'Examples'), bi('Ổ đĩa cứng', 'Hard disk'), bi('Bàn phím, chuột, cổng COM', 'Keyboard, mouse, COM port')],
      ],
    },
    demo: ['io-subsystem', 3, bi('Khối, ký tự và mạng', 'Block, character and network')],
    covers: ['io-02', 'unv-34'],
  },
  {
    title: bi('Đồng hồ và bộ định thời (clock, timer)', 'Clocks and timers'),
    points: [
      bi('**Ba chức năng**: cho biết giờ hiện tại, cho biết thời gian đã trôi qua, và đặt hẹn giờ để kích hoạt một việc vào thời điểm định trước.', '**Three functions**: give the current time, give the elapsed time, and set a timer that triggers an action at a chosen time.'),
      bi('**Bộ định thời lập trình được (Programmable interval timer)**: đặt được khoảng thời gian, hết thời gian thì phát ngắt, một lần hoặc **lặp lại định kỳ**.', '**Programmable interval timer**: can be set to wait a given time and then raise an interrupt, once or **periodically**.'),
      bi('**Vì sao hệ chia sẻ thời gian (time-sharing) cần nó**: ngắt định kỳ trả điều khiển về hệ điều hành sau mỗi quantum để chuyển sang tiến trình khác. Không có nó, một tiến trình lặp vô hạn sẽ giữ CPU mãi.', '**Why time-sharing systems need it**: the periodic interrupt returns control to the operating system after each quantum so it can switch to another process. Without it, a process in an endless loop would keep the CPU forever.'),
      bi('Timer không đo bộ nhớ trống, không đổi xung nhịp CPU và không liên quan tới tốc độ quay của đĩa.', 'The timer does not measure free memory, does not change the CPU clock rate, and has nothing to do with the rotation speed of a disk.'),
    ],
    covers: ['io-x6'],
  },
  {
    title: bi('Blocking, nonblocking và không đồng bộ', 'Blocking, nonblocking and asynchronous I/O'),
    points: [
      bi('**Blocking**: dễ hiểu, dễ dùng, nhưng không đủ cho một số nhu cầu, ví dụ chương trình vừa phải nhận phím vừa phải vẽ màn hình.', '**Blocking**: easy to understand and use, but not enough for some needs, such as a program that must read keys and draw on the screen at the same time.'),
      bi('**Nonblocking**: lời gọi trả về ngay cùng **số byte đã đọc hoặc ghi được**, có thể ít hơn yêu cầu hoặc bằng 0. Dùng cho giao diện người dùng và sao chép dữ liệu có vùng đệm; thường cài đặt bằng đa luồng: một luồng bị chặn, các luồng khác vẫn chạy.', '**Nonblocking**: the call returns at once with **the number of bytes read or written**, which may be less than requested or 0. Used for user interfaces and buffered data copying; often implemented with multithreading: one thread blocks while the others keep running.'),
      bi('**Không đồng bộ (Asynchronous)**: tiến trình chạy tiếp trong lúc vào/ra đang được thực hiện, và hệ vào/ra **gửi tín hiệu khi hoàn thành**. Khó sử dụng hơn, vì chương trình phải tự xử lý thời điểm dữ liệu tới.', '**Asynchronous**: the process keeps running while the I/O is carried out, and the I/O system **signals it on completion**. It is harder to use, because the program has to deal with when the data arrives.'),
      bi('**Nonblocking khác không đồng bộ**: cả hai đều trả về ngay, nhưng nonblocking chỉ đưa phần dữ liệu **đang có sẵn**, còn không đồng bộ sẽ thực hiện **trọn vẹn** yêu cầu rồi báo sau. Ngược với không đồng bộ là **vào/ra đồng bộ (synchronous)**: tiến trình phải chờ vào/ra xong mới chạy tiếp, như blocking.', '**Nonblocking versus asynchronous**: both return at once, but nonblocking delivers only the data **available right now**, while asynchronous carries out the **whole** request and reports later. The opposite of asynchronous is **synchronous I/O**: the process waits until the I/O is done before it goes on, as with blocking.'),
      bi('**Polling khác không đồng bộ**: với polling, chính CPU phải hỏi đi hỏi lại; với không đồng bộ, hệ thống chủ động báo.', '**Polling versus asynchronous**: with polling the CPU itself has to keep asking; with asynchronous I/O the system does the notifying.'),
    ],
    table: {
      headers: [bi('Kiểu', 'Type'), bi('Lời gọi trả về khi nào', 'When the call returns'), bi('Biết đã xong bằng cách nào', 'How completion is known')],
      rows: [
        ['Blocking', bi('Khi vào/ra xong; tiến trình treo', 'When the I/O is done; the process is suspended'), bi('Lời gọi trả về', 'The call returns')],
        ['Nonblocking', bi('Ngay, kèm số byte đã có', 'At once, with the number of bytes so far'), bi('Xem số byte, gọi lại nếu thiếu', 'Check the byte count, call again if short')],
        ['Asynchronous', bi('Ngay, vào/ra chạy ngầm', 'At once, the I/O runs in the background'), bi('Hệ vào/ra gửi tín hiệu', 'The I/O system sends a signal')],
      ],
    },
    demo: ['io-subsystem', 6, bi('Ba cách chờ', 'Three ways to wait')],
    covers: ['io-03', 'io-x3', 'unv-75'],
  },
  {
    title: bi('Dịch vụ của nhân: lập lịch và vùng đệm', 'Kernel services: scheduling and buffering'),
    points: [
      bi('**Lập lịch vào/ra (I/O scheduling)**: mỗi thiết bị có một hàng đợi yêu cầu; nhân sắp lại thứ tự để tăng hiệu năng chung. Một số hệ điều hành còn cố bảo đảm **công bằng** giữa các tiến trình.', '**I/O scheduling**: each device has a queue of requests; the kernel reorders them to improve overall performance. Some operating systems also try to be **fair** among processes.'),
      bi('**Vùng đệm (Buffering)**: giữ dữ liệu trong bộ nhớ **trong lúc** truyền giữa hai thiết bị, hoặc giữa thiết bị và ứng dụng.', '**Buffering**: keep data in memory **while** it is being transferred between two devices, or between a device and an application.'),
      bi('**Ba lý do cần vùng đệm**: (1) bù chênh lệch **tốc độ** giữa bên gửi và bên nhận; (2) bù chênh lệch **kích thước** đơn vị truyền, ví dụ chia và ghép gói tin mạng; (3) giữ **ngữ nghĩa sao chép (copy semantics)**.', '**Three reasons for buffers**: (1) make up for the difference in **speed** between sender and receiver; (2) make up for different transfer **sizes**, for example splitting and reassembling network packets; (3) keep **copy semantics**.'),
      bi('**Copy semantics**: dữ liệu được ghi ra là dữ liệu tại **thời điểm gọi hệ thống**, dù ứng dụng sửa vùng nhớ của nó ngay sau đó. Muốn vậy, nhân chép dữ liệu vào vùng đệm của nhân trước khi trả về.', '**Copy semantics**: the data written out is the data as of the **moment of the system call**, even if the application changes its memory right afterwards. To do this, the kernel copies the data into a kernel buffer before returning.'),
      bi('**Chênh lệch tốc độ rất lớn**: bàn phím và chuột chậm nhất, rồi modem, máy in laser, mạng ethernet, đĩa cứng, đến các bus hệ thống nhanh nhất, cách nhau nhiều bậc độ lớn. Vì vậy vùng đệm là cần thiết.', '**Speed differences are huge**: the keyboard and mouse are slowest, then modem, laser printer, ethernet and hard disk, up to the system buses, which are fastest, many orders of magnitude apart. That is why buffering is necessary.'),
    ],
    demo: ['io-subsystem', 4, 'Buffering'],
    covers: ['io-04', 'unv-36'],
  },
  {
    title: bi('Buffering, caching, spooling và giữ chỗ thiết bị', 'Buffering, caching, spooling and device reservation'),
    points: [
      bi('**Bộ nhớ đệm nhanh (Caching)**: giữ **bản sao** dữ liệu ở bộ nhớ nhanh hơn để lần đọc sau khỏi đi tới thiết bị chậm. Đây là cách tăng hiệu năng rất đáng kể.', '**Caching**: keep a **copy** of data in faster memory so that later reads need not go to the slow device. It improves performance considerably.'),
      bi('**Spooling**: giữ **dữ liệu ra** của từng tiến trình cho thiết bị chỉ phục vụ được **một yêu cầu tại một thời điểm**, như máy in. Mỗi bản in được ghi riêng rồi in lần lượt, nên các bản in không bị trộn vào nhau.', '**Spooling**: hold the **output** of each process for a device that can serve only **one request at a time**, such as a printer. Each job is stored separately and printed in turn, so the jobs do not get mixed up.'),
      bi('**Khác biệt cốt lõi**: buffer có thể giữ **bản duy nhất** của dữ liệu đang trên đường truyền, còn cache **luôn là bản sao** của dữ liệu đã có ở nơi khác. Buffer không bắt buộc phải là bản sao của dữ liệu đã ghi trên đĩa.', '**Key difference**: a buffer may hold the **only copy** of data in transit, while a cache is **always a copy** of data that exists elsewhere. A buffer does not have to be a copy of something already on disk.'),
      bi('**Giữ chỗ thiết bị (Device reservation)**: cho một tiến trình dùng **độc quyền** thiết bị qua lời gọi hệ thống cấp phát và giải phóng. Vì là giữ độc quyền nên phải có cơ chế **chống bế tắc**.', '**Device reservation**: give a process **exclusive** use of a device through system calls that allocate and release it. Because access is exclusive, a mechanism against **deadlock** is needed.'),
    ],
    table: {
      headers: [bi('Kỹ thuật', 'Technique'), bi('Mục đích', 'Purpose'), bi('Dữ liệu bên trong', 'What it holds')],
      rows: [
        ['Buffering', bi('Bù chênh lệch tốc độ và kích thước', 'Bridge speed and size differences'), bi('Có thể là bản duy nhất', 'Possibly the only copy')],
        ['Caching', bi('Đọc lại nhanh hơn', 'Faster repeated access'), bi('Luôn là bản sao', 'Always a copy')],
        ['Spooling', bi('Chia sẻ thiết bị chỉ phục vụ từng yêu cầu một', 'Share a device that serves one request at a time'), bi('Dữ liệu ra đang xếp hàng', 'Queued output')],
      ],
    },
    demo: ['io-subsystem', 5, 'Caching'],
    covers: ['io-04', 'io-x7'],
  },
  {
    title: bi('Xử lý lỗi và cấu trúc dữ liệu của nhân', 'Error handling and kernel data structures'),
    points: [
      bi('**Khôi phục lỗi**: hệ điều hành có thể tự khôi phục nhiều lỗi tạm thời như lỗi đọc đĩa, thiết bị chưa sẵn sàng, lỗi ghi, ví dụ bằng cách thử lại.', '**Error recovery**: the operating system can recover from many temporary errors, such as disk read errors, a device not being ready, or write failures, for example by retrying.'),
      bi('**Khi không khôi phục được**: hàm vào/ra trả về **mã lỗi**, và lỗi được ghi vào **nhật ký (log) lỗi** của hệ thống.', '**When it cannot recover**: the I/O call returns an **error code**, and the problem is recorded in the system error **log**.'),
      bi('**Nhân giữ trạng thái** của các thành phần vào/ra: bảng file đang mở, kết nối mạng, trạng thái thiết bị ký tự; cùng nhiều cấu trúc phức tạp để theo dõi vùng đệm, cấp phát bộ nhớ và các khối còn trống.', '**The kernel keeps the state** of the I/O components: open-file tables, network connections, character-device states; plus many complex structures to track buffers, memory allocation and free blocks.'),
      bi('**Trong UNIX**: mô tả tệp (file descriptor) trỏ vào bảng file mở **của tiến trình**, bảng này trỏ tới bảng file mở **toàn hệ thống** nằm trong nhân. Mỗi bản ghi ở đó chứa con trỏ tới các hàm read, write, select, ioctl, close, nên file thường (trỏ tới bảng inode) và socket (trỏ tới thông tin mạng) được dùng qua cùng một giao diện.', '**In UNIX**: a file descriptor points into the open-file table **of the process**, which points to the **system-wide** open-file table in the kernel. Each record there holds pointers to the read, write, select, ioctl and close functions, so ordinary files (pointing to the inode table) and sockets (pointing to network information) are used through the same interface.'),
      bi('Một số hệ điều hành cài đặt hệ vào/ra theo **hướng đối tượng** hoặc **truyền thông điệp (message passing)**.', 'Some operating systems implement the I/O system in an **object-oriented** way or with **message passing**.'),
    ],
    covers: ['io-x2'],
  },
  {
    title: bi('Từ yêu cầu vào/ra đến thao tác phần cứng', 'From an I/O request to hardware operations'),
    points: [
      bi('**Đọc một file từ đĩa**: (1) xác định thiết bị chứa file; (2) đổi tên file thành cách biểu diễn của file trên thiết bị; (3) đọc dữ liệu vật lý từ đĩa vào vùng đệm; (4) cho tiến trình lấy dữ liệu từ vùng đệm; (5) trả điều khiển cho tiến trình.', '**Reading a file from disk**: (1) determine the device that holds the file; (2) translate the file name into the way the file is represented on the device; (3) physically read the data from disk into a buffer; (4) make the data available to the process from the buffer; (5) return control to the process.'),
      bi('**Đường đi xuống**: tiến trình gọi hệ thống → hệ vào/ra của nhân xem đã có sẵn dữ liệu chưa (ví dụ trong cache). Có rồi thì trả về ngay, không đụng tới thiết bị. Chưa có thì gửi yêu cầu cho driver và chặn tiến trình nếu cần → driver ra lệnh cho bộ điều khiển thiết bị.', '**The way down**: the process makes a system call → the kernel I/O subsystem checks whether it can already satisfy the request (for example from the cache). If yes, it returns at once without touching the device. If not, it sends the request to the driver and blocks the process if needed → the driver issues commands to the device controller.'),
      bi('**Đường đi lên**: thiết bị xong thì bộ điều khiển phát ngắt → hàm xử lý ngắt nhận, cất dữ liệu vào vùng đệm của driver nếu là đọc và báo cho driver → driver xác định yêu cầu nào đã xong và báo hệ vào/ra → nhân chuyển dữ liệu hoặc mã lỗi cho tiến trình → lời gọi hệ thống trả về.', '**The way up**: when the device finishes, the controller raises an interrupt → the interrupt handler receives it, stores the data in the driver buffer if it is input, and signals the driver → the driver determines which request is done and tells the I/O subsystem → the kernel transfers the data or an error code to the process → the system call returns.'),
    ],
    demo: ['io-request', 4, bi('Tiến trình ngủ chờ đĩa', 'The process sleeps while the disk works')],
    covers: ['io-x1', 'io-x2'],
  },
  {
    title: bi('STREAMS trong UNIX', 'STREAMS in UNIX'),
    points: [
      bi('**STREAM**: kênh liên lạc **song công toàn phần (full-duplex)**, tức dữ liệu đi được cả hai chiều cùng lúc, giữa một tiến trình người dùng và một thiết bị.', '**STREAM**: a **full-duplex** communication channel, meaning data can flow both ways at once, between a user process and a device.'),
      bi('**Ba phần**: **stream head** giao tiếp với tiến trình người dùng; **driver end** giao tiếp với thiết bị; ở giữa là **không hoặc nhiều module** (n ≥ 0) để xử lý dữ liệu trên đường đi.', '**Three parts**: the **stream head** talks to the user process; the **driver end** talks to the device; between them are **zero or more modules** (n ≥ 0) that process the data on the way.'),
      bi('**Mỗi phần có hai hàng đợi**: hàng đợi đọc (read queue) cho dữ liệu đi lên tiến trình và hàng đợi ghi (write queue) cho dữ liệu đi xuống thiết bị. Các hàng đợi trao đổi với nhau bằng **truyền thông điệp (message passing)**.', '**Each part has two queues**: a read queue for data going up to the process and a write queue for data going down to the device. The queues exchange data by **message passing**.'),
      bi('**Lợi ích**: có thể thêm hoặc bớt module mà không phải viết lại driver, và cùng một module dùng lại được cho nhiều thiết bị.', '**Benefit**: modules can be added or removed without rewriting the driver, and the same module can be reused for several devices.'),
      bi('STREAMS không phải là thuật toán lập lịch đĩa, cũng không phải bảng trang, và không phải kênh một chiều.', 'STREAMS is not a disk scheduling algorithm, not a page table, and not a one-way channel.'),
    ],
    figure: 'streams',
    covers: ['io-05', 'unv-35'],
  },
  {
    title: bi('Hiệu năng vào/ra', 'I/O performance'),
    points: [
      bi('**Vào/ra là yếu tố chính ảnh hưởng tới hiệu năng hệ thống** vì: CPU phải chạy mã của driver và của nhân; mỗi ngắt gây chuyển ngữ cảnh (context switch); dữ liệu bị chép qua lại; và lưu lượng mạng đặc biệt tốn kém.', '**I/O is a major factor in system performance** because: the CPU has to run driver and kernel code; each interrupt causes a context switch; data is copied back and forth; and network traffic is especially costly.'),
      bi('**Ví dụ gõ một ký tự qua mạng**: bên gửi có ngắt bàn phím, driver, nhân, chuyển sang tiến trình người dùng rồi lại xuống nhân, driver mạng và card mạng; bên nhận lại đi qua ngắt, driver, nhân và các tiến trình dịch vụ. Một ký tự gây ra nhiều ngắt và nhiều lần chuyển ngữ cảnh ở cả hai máy.', '**Example of typing one character over a network**: the sender goes through the keyboard interrupt, driver, kernel, a switch to the user process and back down to the kernel, network driver and network adapter; the receiver goes through an interrupt, driver, kernel and service processes. One character causes many interrupts and context switches on both machines.'),
      bi('**Các cách cải tiến**: (1) giảm số lần chuyển ngữ cảnh; (2) giảm số lần sao chép dữ liệu; (3) giảm số ngắt bằng cách truyền nhiều dữ liệu mỗi lần và dùng controller thông minh; (4) dùng DMA; (5) cân bằng tải giữa CPU, bộ nhớ, bus và vào/ra để có thông lượng cao nhất.', '**Ways to improve it**: (1) fewer context switches; (2) fewer data copies; (3) fewer interrupts, by moving more data each time and using smart controllers; (4) use DMA; (5) balance the load among CPU, memory, bus and I/O for the best throughput.'),
      bi('**Cách làm chậm đi**: tạo một ngắt cho mỗi byte, hoặc để CPU tự chép từng byte thay cho DMA. Cả hai đều làm tăng số ngắt hoặc tăng việc của CPU.', '**What makes it slower**: raising an interrupt for every byte, or letting the CPU copy each byte instead of DMA. Both add interrupts or CPU work.'),
      bi('**Cân bằng là cần thiết** vì khi một thành phần đã quá tải, tăng tốc thành phần khác chỉ làm chúng chờ nhau.', '**Balance matters** because when one component is overloaded, speeding up another only makes it wait.'),
      bi('**Đặt chức năng ở tầng nào**: thuật toán mới thường bắt đầu ở mã ứng dụng, rồi chuyển dần xuống nhân, driver, bộ điều khiển và thiết bị. Càng xuống thấp thì **hiệu quả**, **chi phí phát triển** và mức trừu tượng càng tăng nhưng **độ mềm dẻo** càng giảm; càng lên cao thì càng dễ thay đổi.', '**Where to place a function**: a new algorithm usually starts in application code and moves down over time into the kernel, driver, controller and device. Going down increases **efficiency**, **development cost** and abstraction but reduces **flexibility**; going up makes changes easier.'),
    ],
    covers: ['io-x4', 'io-01'],
  },
];
