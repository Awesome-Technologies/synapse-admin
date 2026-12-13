import { get } from "lodash";

import { Avatar, AvatarProps } from "@mui/material";
import { useRecordContext } from "react-admin";

type AvatarFieldProps = { source: string; sortable?: boolean; label?: string } & Pick<
  AvatarProps,
  "alt" | "classes" | "sizes" | "sx" | "variant"
>;

const AvatarField = ({ source, ...rest }: AvatarFieldProps) => {
  const record = useRecordContext(rest);
  const src = get(record, source)?.toString();
  const { alt, classes, sizes, sx, variant } = rest;
  return <Avatar alt={alt} classes={classes} sizes={sizes} src={src} sx={sx} variant={variant} />;
};

export default AvatarField;
