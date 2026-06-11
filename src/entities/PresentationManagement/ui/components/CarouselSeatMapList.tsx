import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/shadcn/carousel";
import { AnimatePresence, Reorder } from "framer-motion";
import SeatMapItem from "./SeatMapItem";
import { useReorderSeatMaps } from "../../service/presentationService";
import _ from "lodash";
import { useSeatManagementStore } from "@/store/seatManagementStore";

interface Props {
  seatMaps: (SeatMap & {
    usersByExtension: User[];
  })[];
  seatMapIdSelected?: string;
  setSeatMapSelected: Dispatch<
    SetStateAction<
      | (SeatMap & {
          usersByExtension: User[];
        })
      | null
    >
  >;
}

const CarouselSeatMapList = ({
  seatMaps,
  seatMapIdSelected,
  setSeatMapSelected,
}: Props) => {
  const [seatMapCarousel, setSeatMapCarousel] = useState<
    (SeatMap & {
      usersByExtension: User[];
    })[]
  >([]);
  const { setSeatMapIdSelected } = useSeatManagementStore.getState();

  useEffect(() => {
    setSeatMapCarousel(seatMaps);
  }, [seatMaps]);

  const { mutate } = useReorderSeatMaps();

  return (
    <Carousel
      opts={{
        align: "start",
        loop: false,
        watchDrag: false,
      }}
    >
      <Reorder.Group
        axis="x"
        onReorder={setSeatMapCarousel}
        values={seatMapCarousel}
      >
        <AnimatePresence initial={false}>
          <CarouselContent>
            {seatMapCarousel.map((seatMap) => (
              <CarouselItem key={seatMap.id} className="basis-1/4">
                <SeatMapItem
                  onDragEnd={() => {
                    if (!_.isEqual(seatMaps, seatMapCarousel)) {
                      const orderSeatMaps = seatMapCarousel.map(
                        (seatMap, index) => ({
                          id: seatMap.id,
                          order: index,
                        })
                      );
                      mutate(orderSeatMaps);
                    }
                  }}
                  seatMap={seatMap}
                  seatMapIdSelected={seatMapIdSelected}
                  onClick={() => {
                    setSeatMapSelected(seatMap);
                    setSeatMapIdSelected(seatMap.id);
                  }}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </AnimatePresence>
      </Reorder.Group>
      <CarouselPrevious className="rounded-lg" />
      <CarouselNext className="rounded-lg" />
    </Carousel>
  );
};

export default CarouselSeatMapList;
