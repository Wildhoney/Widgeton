import { useCallback, useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { Surface, useHandler } from "widgeton";
import { Id, Type, type Cat, type Widgets } from "../../types";
import { useCats } from "../../utils";
import { colors, styles } from "../../theme/utils";
import { CatProfile } from "../cat-profile";

/** Ten random cat photos with shuffle, refresh, and a shared profile drawer. */
export function CatList() {
  const handler = useHandler<Widgets>();
  const [selected, setSelected] = useState<Cat | null>(null);
  const { widgets: cats, loading, error, load } = useCats();
  const render = useCallback(
    (widget: Widgets) => {
      switch (widget.type) {
        case Type.Intro:
          return (
            <View style={styles.intro}>
              <View style={styles.headingRow}>
                <Text style={styles.title}>Cat club.</Text>
                <Pressable
                  role="button"
                  accessibilityLabel="Show 10 new cats"
                  disabled={widget.props.loading}
                  onPress={() => void load()}
                  style={styles.shuffleButton}
                >
                  <Text style={styles.shuffleText}>Shuffle</Text>
                </Pressable>
              </View>
              <Text style={styles.subtitle}>
                Ten random cats. Tap one to meet them.
              </Text>
            </View>
          );
        case Type.Cat: {
          const { cat } = widget.props;
          return (
            <Pressable
              role="button"
              accessibilityLabel={"View cat profile " + cat.id}
              onPress={() => {
                setSelected(cat);
                void handler.current?.dialog.open(Id.Profile);
              }}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <Image
                source={{ uri: cat.url }}
                accessibilityLabel="Cat photo"
                style={styles.photo}
                resizeMode="cover"
              />
              <View style={styles.caption}>
                <Text style={styles.cardTitle}>
                  {cat.breeds?.[0]?.name ?? "Meet this cat"}
                </Text>
                <Text style={styles.cardAction}>View profile</Text>
              </View>
            </Pressable>
          );
        }
        case Type.Status:
          return (
            <View style={styles.status}>
              {widget.props.loading ? (
                <>
                  <ActivityIndicator color={colors.blue} />
                  <Text style={styles.muted}>Finding ten cats…</Text>
                </>
              ) : widget.props.error ? (
                <>
                  <Text role="alert" style={styles.body}>
                    {widget.props.error}
                  </Text>
                  <Pressable
                    role="button"
                    onPress={() => void load()}
                    style={styles.button}
                  >
                    <Text style={styles.buttonText}>Try again</Text>
                  </Pressable>
                </>
              ) : null}
            </View>
          );
        default:
          return null;
      }
    },
    [handler, load],
  );
  const widgets: Widgets[] = [
    { id: "feed:intro", type: Type.Intro, props: { loading } },
    ...cats,
    ...(loading || error
      ? [
          {
            id: "feed:status",
            type: Type.Status as const,
            props: { loading, error },
          },
        ]
      : []),
  ];
  return (
    <Surface
      testID="cat-feed"
      handler={handler}
      widgets={widgets}
      render={render}
      onRefresh={() => void load()}
      refreshing={loading && cats.length > 0}
      estimatedItemSize={320}
      style={styles.surface}
    >
      <CatProfile cat={selected} handler={handler} />
    </Surface>
  );
}
