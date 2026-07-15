import Link from "next/link";

export default function BannerCard({
    src,
    link,
}: {
    src: string;
    link: string;
}) {
    return (
        <div className="
                snap-start
                relative
                flex-[0_0_100%]
                sm:flex-[0_0_82%]
                lg:flex-[0_0_64%]
                max-w-full
                aspect-[16/9]
                overflow-hidden
                rounded-lg
            ">
        <Link
            href={link}
            className="block h-full w-full"
        >
            <img
                src={src}
                alt="Banner"
                className="h-full w-full object-cover"
            />
        </Link>

            <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>
        </div>
    );
}
