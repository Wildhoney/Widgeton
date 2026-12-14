import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Dialog } from "widgeton";
import {
  Id,
  Type,
  type Cat,
  type CatProfileProps,
  type Widgets,
} from "../../types";
import { fetchCat } from "../../utils";
import { colors, styles } from "../../theme/utils";

/** A cat profile and enquiry confirmation, chained through the shared handler. */
export function CatProfile({ cat, handler }: CatProfileProps) {
  const [details, setDetails] = useState<Cat | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [message, setMessage] = useState("");
  const [validation, setValidation] = useState("");
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const returnToProfile = useRef(false);
  useEffect(() => {
    setMessage("");
    setValidation("");
    returnToProfile.current = false;
  }, [cat?.id]);
  useEffect(
    () => () => {
      returnToProfile.current = false;
    },
    [],
  );
  useEffect(() => {
    if (!cat) return;
    const request = new AbortController();
    setLoading(true);
    setError("");
    void fetchCat(cat.id, request.signal)
      .then((next) => {
        if (!request.signal.aborted) setDetails(next);
      })
      .catch(() => {
        if (!request.signal.aborted)
          setError("Couldn’t load this cat’s details.");
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, [cat, retry]);
  const current = details?.id === cat?.id ? details : cat;
  const widgets: Widgets[] = current
    ? [
        {
          id: "profile:header",
          type: Type.DrawerHeader,
          props: { title: "Cat profile", label: "Close cat profile" },
        },
        { id: "profile:photo", type: Type.Photo, props: { cat: current } },
        { id: "profile:details", type: Type.Details, props: { cat: current } },
        { id: "profile:enquiry", type: Type.Enquiry, props: {}, target: input },
        { id: "profile:close", type: Type.Close, props: {} },
      ]
    : [];
  const confirmation: Widgets[] = [
    {
      id: "confirmation:header",
      type: Type.DrawerHeader,
      props: { title: "Enquiry", label: "Close confirmation" },
    },
    {
      id: "confirmation:message",
      type: Type.Confirmation,
      props: { catName: current?.breeds?.[0]?.name ?? "this cat" },
    },
  ];
  /** Explicit navigation avoids waiting for a dismissal callback on button presses. */
  const backToProfile = () => {
    returnToProfile.current = false;
    void handler.current?.dialog.open(Id.Profile);
  };
  /** The confirmation returns to its profile; the profile itself returns to the feed. */
  const closeDrawer = () => {
    if (returnToProfile.current) backToProfile();
    else void handler.current?.dialog.close();
  };
  /** The same widget renderer serves both drawers; each retains its own list. */
  const render = (widget: Widgets) => {
    switch (widget.type) {
      case Type.DrawerHeader:
        return (
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerTitle}>{widget.props.title}</Text>
            <Pressable
              role="button"
              accessibilityLabel={widget.props.label}
              hitSlop={8}
              style={styles.closeIcon}
              onPress={closeDrawer}
            >
              <Text style={styles.closeIconText}>×</Text>
            </Pressable>
          </View>
        );
      case Type.Photo:
        return (
          <Image
            source={{ uri: widget.props.cat.url }}
            accessibilityLabel="Cat profile photo"
            resizeMode="cover"
            style={styles.profilePhoto}
          />
        );
      case Type.Details: {
        const breed = widget.props.cat.breeds?.[0];
        return (
          <View style={styles.details}>
            <Text style={styles.profileTitle}>
              {breed?.name ?? "Meet this cat"}
            </Text>
            {loading ? (
              <ActivityIndicator color={colors.blue} />
            ) : error ? (
              <>
                <Text role="alert" style={styles.body}>
                  {error}
                </Text>
                <Pressable
                  role="button"
                  style={styles.button}
                  onPress={() => setRetry((value) => value + 1)}
                >
                  <Text style={styles.buttonText}>Retry details</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.body}>
                  {breed?.description ??
                    "Breed information isn’t available for this cat. Enjoy the photo."}
                </Text>
                {breed?.origin ? (
                  <Text style={styles.fact}>Origin: {breed.origin}</Text>
                ) : null}
                {breed?.life_span ? (
                  <Text style={styles.fact}>
                    Life span: {breed.life_span} years
                  </Text>
                ) : null}
                {breed?.temperament ? (
                  <Text style={styles.body}>{breed.temperament}</Text>
                ) : null}
              </>
            )}
          </View>
        );
      }
      case Type.Enquiry:
        return (
          <View style={styles.enquiry}>
            <Text style={styles.cardTitle}>Ask about this cat</Text>
            <TextInput
              ref={input}
              multiline
              accessibilityLabel="Your enquiry"
              placeholder="What would you like to know?"
              value={message}
              onChangeText={(value) => {
                setMessage(value);
                setValidation("");
              }}
              placeholderTextColor={colors.muted}
              textAlignVertical="top"
              style={styles.textarea}
            />
            {validation ? (
              <Text role="alert" style={styles.validation}>
                {validation}
              </Text>
            ) : null}
            <Pressable
              role="button"
              style={styles.button}
              onPress={() => {
                if (!message.trim()) {
                  setValidation("Write a message before sending your enquiry.");
                  input.current?.focus();
                  return;
                }
                Keyboard.dismiss();
                returnToProfile.current = true;
                void handler.current?.dialog.open(Id.EnquirySent).catch(() => {
                  returnToProfile.current = false;
                  setValidation("Couldn’t open the confirmation. Try again.");
                });
              }}
            >
              <Text style={styles.buttonText}>Send enquiry</Text>
            </Pressable>
            <Text style={styles.muted}>Demo only. Nothing is sent.</Text>
          </View>
        );
      case Type.Close:
        return (
          <Pressable
            role="button"
            style={[styles.secondaryButton, styles.close]}
            onPress={() => void handler.current?.dialog.close()}
          >
            <Text style={styles.shuffleText}>Back to cats</Text>
          </Pressable>
        );
      case Type.Confirmation:
        return (
          <View style={styles.confirmation}>
            <Text style={styles.confirmationTitle}>
              Thanks for your enquiry.
            </Text>
            <Text style={styles.body}>
              {"About " + widget.props.catName + "."}
            </Text>
            <Text style={styles.muted}>Demo only. Nothing was sent.</Text>
            <Pressable
              role="button"
              style={styles.button}
              onPress={backToProfile}
            >
              <Text style={styles.buttonText}>Back to cat profile</Text>
            </Pressable>
          </View>
        );
      default:
        return null;
    }
  };
  return (
    <>
      <Dialog<Widgets>
        id={Id.Profile}
        handler={handler}
        testID="cat-profile"
        widgets={widgets}
        render={render}
        style={styles.surface}
        offset={16}
      />
      <Dialog<Widgets>
        id={Id.EnquirySent}
        handler={handler}
        testID="enquiry-confirmation"
        widgets={confirmation}
        render={render}
        style={styles.surface}
        detents={[0.32]}
        sheet={{
          onDidDismiss: () => {
            if (!returnToProfile.current) return;
            backToProfile();
          },
        }}
      />
    </>
  );
}
