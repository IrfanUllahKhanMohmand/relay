import { createRoom, type Room } from "../models/room.js";

export class RoomStore {
  private readonly rooms = new Map<string, Room>();

  create(name: string, hostId: string): Room {
    const room = createRoom({ name, hostId });
    this.rooms.set(room.id, room);
    return room;
  }

  get(id: string): Room | undefined {
    return this.rooms.get(id);
  }

  list(): Room[] {
    return [...this.rooms.values()].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  update(id: string, hostId: string, name: string): Room {
    const room = this.rooms.get(id);
    if (!room) {
      throw new Error("room not found");
    }
    if (room.hostId !== hostId) {
      throw new Error("only the host can update the room");
    }
    const trimmed = name.trim();
    if (!trimmed) {
      throw new Error("name is required");
    }
    room.name = trimmed;
    return room;
  }

  delete(id: string, hostId: string): void {
    const room = this.rooms.get(id);
    if (!room) {
      throw new Error("room not found");
    }
    if (room.hostId !== hostId) {
      throw new Error("only the host can delete the room");
    }
    this.rooms.delete(id);
  }
}

export function serializeRoom(room: Room) {
  return {
    id: room.id,
    name: room.name,
    hostId: room.hostId,
    createdAt: room.createdAt.toISOString(),
  };
}
