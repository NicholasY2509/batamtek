import React from "react";
import { Link } from "@inertiajs/react";
import {
    Menu,
    MenuHandler,
    MenuList,
    MenuItem,
    Avatar,
    Typography,
} from "@material-tailwind/react";

export default function UserIcon({ photoProfile, role }) {
    return (
        <Menu>
            <MenuHandler>
                <Avatar
                    variant="circular"
                    alt="user profile"
                    className="cursor-pointer mr-2 border-secondaryColor hover:opacity-50 transition-all duration-300 h-10 w-10"
                    src={
                        photoProfile
                            ? photoProfile
                            : "https://static.vecteezy.com/system/resources/previews/008/506/404/original/contact-person-red-icon-free-png.png"
                    }
                    withBorder={true}
                />
            </MenuHandler>
            <MenuList className="bg-white text-text_color border-none font-bold shadow-xl rounded-xl z-50">
                {role === "ADMIN" ? (
                    <Link href={route("dashboard")} method="get">
                        <MenuItem className="flex items-center gap-2 hover:bg-secondaryColor hover:text-primary">
                            <Typography variant="small" className="font-medium">
                                Dashboard Admin
                            </Typography>
                        </MenuItem>
                    </Link>
                ) : (
                    <Link href={route("userProfile.edit")} method="get">
                        <MenuItem className="flex items-center gap-2 hover:bg-secondaryColor hover:text-primary">
                            <Typography variant="small" className="font-medium">
                                Profile Saya
                            </Typography>
                        </MenuItem>
                    </Link>
                )}
                <hr className="my-2 border-secondaryColor" />
                <Link href={route("logout")} method="post" as="button">
                    <MenuItem className="flex items-center gap-2 hover:bg-secondaryColor hover:text-primary w-48">
                        <Typography variant="small" className="font-medium text-red-600">
                            Keluar
                        </Typography>
                    </MenuItem>
                </Link>
            </MenuList>
        </Menu>
    );
}
