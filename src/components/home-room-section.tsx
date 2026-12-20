import RoomCard from "@/components/room-card/room-card";
import RoomCarousel from "@/components/room-carousel";
import { getPrices, getRoomTypes } from "@/lib/data-cache";
import { Price } from "@/types/price";
import { RoomType } from "@/types/room";


function getMinPriceForRoomType(roomType: string, prices: Price[]) {
  let minPrice = Infinity;

  prices.forEach((priceRule) => {
    priceRule.time_slots.forEach((timeSlot) => {
      timeSlot.prices.forEach((roomPrice) => {
        if (roomPrice.room_type === roomType) {
          minPrice = Math.min(minPrice, roomPrice.price);
        }
      });
    });
  });

  return minPrice === Infinity ? 0 : minPrice;
}

export default async function HomeRoomSection() {
  const [rooms, prices] = await Promise.all([getRoomTypes(), getPrices()]);

  const displayRooms = rooms
    .filter((room) => room.type !== "small")
    .sort((a, b) => {
      const typeOrder: Record<string, number> = {
        medium: 1,
        large: 2,
        dorm: 3,
        board_game: 4,
      };
      return (typeOrder[a.type] ?? 99) - (typeOrder[b.type] ?? 99);
    });

  if (displayRooms.length === 0) return null;

  return (
    <section
      id="booking"
      className="scroll-mt-24 py-8 sm:scroll-mt-32 sm:py-12"
    >
      <div className="mx-auto">
        <h2>Chọn <em>không gian</em></h2>
        <RoomCarousel>
          {displayRooms.map((room: RoomType, index) => {
            const minPrice = getMinPriceForRoomType(room.type, prices);
            return (
              <div
                key={room._id}
                className="min-w-0 h-full"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <RoomCard room={room} minPrice={minPrice} />
              </div>
            );
          })}
        </RoomCarousel>
      </div>
    </section>
  );
}
