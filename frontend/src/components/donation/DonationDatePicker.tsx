
import { useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

interface DonationDatePickerProps {
    preparedAt: Date;
    expiryAt: Date;
    onPreparedAtChange: (date: Date) => void;
    onExpiryAtChange: (date: Date) => void;
}

type PickerTarget = 'preparedAt' | 'expiryAt';

export default function DonationDatePicker({
    preparedAt,
    expiryAt,
    onPreparedAtChange,
    onExpiryAtChange,
}: DonationDatePickerProps) {
    const [pickerTarget, setPickerTarget] =
        useState<PickerTarget | null>(null);

    const [pickerMode, setPickerMode] =
        useState<'date' | 'time'>('date');

    const [tempDate, setTempDate] = useState(new Date());

    const openPicker = (
        target: PickerTarget,
        mode: 'date' | 'time',
    ) => {
        const currentDate =
            target === 'preparedAt' ? preparedAt : expiryAt;

        setTempDate(currentDate);
        setPickerTarget(target);
        setPickerMode(mode);
    };

    const handleChange = (
        event: DateTimePickerEvent,
        selectedDate?: Date,
    ) => {
        if (Platform.OS === 'android') {
            if (event.type === 'dismissed' || !selectedDate) {
                setPickerTarget(null);
                return;
            }

            if (pickerMode === 'date') {
                setTempDate(selectedDate);
                setPickerMode('time');
                return;
            }

            updateSelectedDate(selectedDate);
            setPickerTarget(null);
            return;
        }

        if (event.type === 'set' && selectedDate) {
            updateSelectedDate(selectedDate);
        }
    };

    const updateSelectedDate = (selectedDate: Date) => {
        if (pickerTarget === 'preparedAt') {
            onPreparedAtChange(selectedDate);
        } else if (pickerTarget === 'expiryAt') {
            onExpiryAtChange(selectedDate);
        }
    };

    const formatDate = (date: Date) =>
        date.toLocaleDateString();

    const formatTime = (date: Date) =>
        date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });

    const renderDateCard = (
        title: string,
        date: Date,
        target: PickerTarget,
    ) => (
        <View className="gap-2">
            <Text className="font-semibold text-gray-800">
                {title}
            </Text>

            <View className="flex-row gap-2">
                <Pressable
                    onPress={() => openPicker(target, 'date')}
                    className="flex-1 flex-row items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3"
                >
                    <Ionicons name="calendar-outline" size={19} color="#16A34A" />

                    <Text className="flex-1 text-sm text-gray-700">
                        {formatDate(date)}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => openPicker(target, 'time')}
                    className="flex-row items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3"
                >
                    <Ionicons name="time-outline" size={19} color="#16A34A" />

                    <Text className="text-sm text-gray-700">
                        {formatTime(date)}
                    </Text>
                </Pressable>
            </View>
        </View>
    );

    return (
        <View className="gap-5">

            {renderDateCard(
                'Food Preparation Date & Time *',
                preparedAt,
                'preparedAt',
            )}

            {renderDateCard(
                'Food Expiry Date & Time *',
                expiryAt,
                'expiryAt',
            )}

            {pickerTarget && (
                <DateTimePicker
                    value={tempDate}
                    mode={pickerMode}
                    display="default"
                    minimumDate={
                        pickerTarget === 'expiryAt' ? preparedAt : undefined
                    }
                    onChange={handleChange}
                />
            )}

        </View>
    );
}
