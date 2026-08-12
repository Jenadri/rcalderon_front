import { useMutation } from "@tanstack/react-query";

import { voboConstructorService } from "../api/voboConstructorService";

import type {
    VoboConstructorBbva,
} from "../models/vobo_constructor_bbva";


export function useGuardarVoboConstructor() {

    return useMutation({
        mutationFn: (
            model: VoboConstructorBbva
        ) =>
            voboConstructorService.save(
                model
            ),
    });

}