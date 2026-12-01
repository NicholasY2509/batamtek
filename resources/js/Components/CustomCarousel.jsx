import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

export default function CustomCarousel({ banners }) {
    const hasBanners = banners && banners.length > 0;

    const defaultBanners = [
        "https://images.tokopedia.net/img/cache/1208/NsjrJu/2024/6/13/233a4d3e-c11b-4a1e-bb23-8a323d625d3b.jpg.webp?ect=4g",
        "https://images.tokopedia.net/img/cache/1208/NsjrJu/2024/6/3/26b0a311-394c-4bb9-98ed-533868bf15db.jpg.webp?ect=4g",
        "https://images.tokopedia.net/img/cache/1208/NsjrJu/2024/6/11/02eb8372-0d89-481c-9b52-e988624552ab.jpg.webp?ect=4g"
    ];

    return (
        <div className="flex justify-between">
            <Carousel
                additionalTransfrom={0}
                arrows
                autoPlaySpeed={3500}
                centerMode={false}
                containerClass="w-full h-full"
                dotListClass=""
                draggable
                focusOnSelect={false}
                infinite
                itemClass="h-full"
                keyBoardControl
                minimumTouchDrag={80}
                pauseOnHover
                renderArrowsWhenDisabled={false}
                renderButtonGroupOutside={false}
                renderDotsOutside={false}
                responsive={{
                    desktop: {
                        breakpoint: { max: 3000, min: 1024 },
                        items: 1,
                        partialVisibilityGutter: 0,
                    },
                    mobile: {
                        breakpoint: { max: 1024, min: 0 },
                        items: 1,
                        partialVisibilityGutter: 0,
                    },
                    tablet: {
                        breakpoint: { max: 1024, min: 464 },
                        items: 1,
                        partialVisibilityGutter: 0,
                    },
                }}
                rewind={false}
                rewindWithAnimation={false}
                rtl={false}
                shouldResetAutoplay
                showDots={false}
                sliderClass="h-full"
                slidesToSlide={1}
                swipeable
                autoPlay={true}
            >
                {hasBanners ? (
                    banners.map((b) => (
                        <div key={b.id} className="h-56 sm:h-72 w-full overflow-hidden rounded-2xl">
                            <img
                                src={`/${b.image}`}
                                alt={b.title || "Banner"}
                                className="h-full w-full object-cover rounded-2xl"
                            />
                        </div>
                    ))
                ) : (
                    defaultBanners.map((src, idx) => (
                        <div key={idx} className="h-56 sm:h-72 w-full overflow-hidden rounded-2xl">
                            <img
                                src={src}
                                alt={`banner-${idx}`}
                                className="h-full w-full object-cover rounded-2xl"
                            />
                        </div>
                    ))
                )}
            </Carousel>
        </div>
    );
}
