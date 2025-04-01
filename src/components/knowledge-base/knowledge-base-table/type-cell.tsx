import { Tooltip } from "@/components/ui/tooltip";
import { useGetKnowledgeBaseManifest } from "@/hooks/data-fetching/useKnowledgebase";
import { useTheme } from "next-themes";
import Image from "next/image";
import PlusSvg from "../../../../public/images/plusSvg";

interface Props {
  types: string[];
}

const TypeCell = ({ types }: Props) => {
  const { data: knowledgebaseManifestData } = useGetKnowledgeBaseManifest();
  const manifest = knowledgebaseManifestData?.data.resource_types;
  const { theme } = useTheme();
  const typeDetails = types.map((type) => {
    const typeInfo = manifest?.find((m) => m.key === type);
    return {
      key: type,
      icon_url: theme === "dark" ? typeInfo?.dark_icon_url || "" : typeInfo?.light_icon_url || ""
    };
  });

  const first3Types = typeDetails.slice(0, 3);
  const restTypes = typeDetails.slice(3);

  if (!types.length) {
    return "-";
  }
  return (
    <div className="flex items-center gap-2 text-text">
      {/* <YouTubeSvg />
      <GoogleSvg />
      <YahooSvg /> */}
      {first3Types?.map((type, index) => (
        <Image key={index} src={type.icon_url} alt={type.key} width={14} height={14} />
      ))}
      {!!restTypes.length && (
        <Tooltip
          side="bottom"
          message={
            <>
              {restTypes?.map((type, index) => (
                <Image key={index} src={type.icon_url} alt={type.key} width={14} height={14} />
              ))}
              {/* <GoogleDriveSvg />
            <PythonSvg />
            <PdfSvg />
            <DuckSvg /> */}
            </>
          }
          className="flex items-center rounded-lg gap-[10px] px-3 py-2 bg-gray-50 dark:bg-background-hover
         shadow-[0_1px_1px_rgba(0,0,0,0.15)] dark:shadow-[0_0_5px_rgba(0,0,0,0.35)]"
          arrowClassName="fill-gray-50 dark:fill-background-hover"
        >
          <PlusSvg className="text-gray-500 hover:text-text" />
        </Tooltip>
      )}
    </div>
  );
};

export default TypeCell;
