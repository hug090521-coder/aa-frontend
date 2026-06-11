
interface Seat {
  id?: string, x: number, y: number, code: string, extension: string
}

type OrderSeatMap = {
  id: string;
  order: number;
}

type SeatMap = {
  id: string;
  name: string
  floor: string
  branch: string
  maxY: number
  maxX: number
  createdAt: Date
  updatedAt: Date
  seats: Seat[]
}

type SeatMapForm = Pick<SeatMap, 'name' | 'floor' | 'branch' | 'maxX' | 'maxY'>

type MapInfo = {
  name: string;
  floor: string;
  branch: string;
  maxX: number | null;
  maxY: number | null;
}

type SeatMapsByPageResponse = {
  getSeatMapsByPage: {
    results: SeatMap[];
    totalItem: number;
    totalPage: number;

  }
}

type SelectItem = {
  value: string;
  label: string;
}

interface NodeFlow {
  id: string,
  position: {
    x: number,
    y: number,
  },
  type: string,
  data: {
    seatId: string;
    extension: string;
  }
}

type SeatNode = Node<{ seatId: string; extension: string }>;