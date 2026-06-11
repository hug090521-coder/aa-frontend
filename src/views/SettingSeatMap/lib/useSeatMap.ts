import useTranslation from '@/utils/hooks/useTranslation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react'
import { useForm } from 'react-hook-form';
import stringWidth from 'string-width';
import { z } from 'zod';

const defaultValues = {
    name: "",
    floor: "",
    branch: "",
    maxX: 5,
    maxY: 5,
};
const useSeatMap = () => {
    const { t } = useTranslation();
    const seatMapSchema = useMemo(() => z.object({
        name: z
            .string()
            .min(1, t('settingSeatMap.seatMap.errorMessage.name.required'))
            .refine((val) => stringWidth(val) <= 50, {
                message: t('settingSeatMap.seatMap.errorMessage.name.maxLength', {
                    halfWidth: 50,
                    fullWidth: 25
                }),
            }),
        floor: z.string().min(1, t('settingSeatMap.seatMap.errorMessage.floor.required')),
        branch: z.string().min(1, t('settingSeatMap.seatMap.errorMessage.branch.required')),
        maxX: z
            .number()
            .min(1, t('settingSeatMap.seatMap.errorMessage.layout.x'))
            .max(10, "Map X must be less than or equal to 10"),
        maxY: z
            .number()
            .min(1, t('settingSeatMap.seatMap.errorMessage.layout.y'))
            .max(10, "Map Y must be less than or equal to 10"),
    }), [t]);

    const seatSchema = useMemo(() => z.object({
        id: z.string(),
        seatId: z
            .string()
            .min(1, t('settingSeatMap.seatMap.errorMessage.seatId.required'))
            .refine((val) => stringWidth(val) <= 30, {
                message: t('settingSeatMap.seatMap.errorMessage.seatId.maxLength', {
                    halfWidth: 30,
                    fullWidth: 15
                }),
            }),
        extension: z
            .string()
            .min(1, t('settingSeatMap.seatMap.errorMessage.extension.required'))
            .regex(/^[A-Za-z0-9]+$/, {
                message: t('settingSeatMap.seatMap.errorMessage.extension.specialCharacters'),
            })
            .refine((val) => stringWidth(val) === val.length, {
                message: t('settingSeatMap.seatMap.errorMessage.extension.allowedHalfWidth'),
            })
            .refine((val) => val.length <= 15, {
                message: t('settingSeatMap.seatMap.errorMessage.extension.maxLength', {
                    halfWidth: 15
                }),
            })
    }), [t])


    type SettingSeatMapSchema = z.infer<typeof seatMapSchema>
    type SeatSchema = z.infer<typeof seatSchema>;


    const methods = useForm<SettingSeatMapSchema>({
        resolver: zodResolver(seatMapSchema),
        defaultValues,
    });

    const useSeatMethods = (id: string,
        extension: string,
        seatId: string) => useForm<SeatSchema>({
            resolver: zodResolver(seatSchema),
            defaultValues: {
                id,
                seatId,
                extension,
            },
        })
    return { methods, defaultValues, useSeatMethods }
}

export default useSeatMap