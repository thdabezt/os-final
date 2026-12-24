import scheduling from './notes/scheduling.js';
import threads from './notes/threads.js';
import deadlocks from './notes/deadlocks.js';
import mainMemory from './notes/main-memory.js';
import virtualMemory from './notes/virtual-memory.js';
import fileSystem from './notes/file-system.js';
import storageSystem from './notes/storage-system.js';
import sync from './notes/sync.js';
import ioSystems from './notes/io-systems.js';
import intro from './notes/intro.js';
import process from './notes/process.js';
import ipc from './notes/ipc.js';

export const NOTES = {
  scheduling,
  threads,
  deadlocks,
  'main-memory': mainMemory,
  'virtual-memory': virtualMemory,
  'file-system': fileSystem,
  'storage-system': storageSystem,
  sync,
  'io-systems': ioSystems,
  intro,
  process,
  ipc,
};
